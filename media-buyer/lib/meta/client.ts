/**
 * The ONLY file that imports facebook-nodejs-business-sdk. Wraps every call
 * with exponential backoff on rate limits and writes one api_log row per
 * attempt. Callers depend on the MetaService interface, never the SDK.
 */
import { getMetaToken } from './token';
import {
  MetaAdSchema,
  MetaAdSetSchema,
  MetaCampaignSchema,
  MetaInsightRowSchema,
  type MetaAd,
  type MetaAdSet,
  type MetaCampaign,
  type MetaInsightRow,
  type MetaService,
} from './types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const bizSdk = require('facebook-nodejs-business-sdk');

const RETRYABLE_CODES = new Set([4, 17, 32, 613, 80000, 80003, 80004]); // Meta throttling codes
const MAX_RETRIES = 5;

export type ApiLogger = (entry: {
  provider: 'meta';
  endpoint: string;
  method: string;
  status: number | null;
  durationMs: number;
  error: string | null;
  retryCount: number;
}) => Promise<void>;

const CAMPAIGN_FIELDS = ['id', 'name', 'objective', 'status', 'daily_budget'];
const ADSET_FIELDS = ['id', 'name', 'campaign_id', 'status', 'daily_budget', 'targeting'];
const AD_FIELDS = ['id', 'name', 'adset_id', 'status', 'creative{id,thumbnail_url}'];
const INSIGHT_FIELDS = [
  'date_start', 'date_stop', 'campaign_id', 'adset_id', 'ad_id',
  'spend', 'impressions', 'clicks', 'frequency', 'actions', 'action_values',
];

export class MetaClient implements MetaService {
  private constructor(
    private accountId: string,
    private log: ApiLogger,
  ) {}

  static async create(accountId: string, log: ApiLogger): Promise<MetaClient> {
    const token = await getMetaToken();
    bizSdk.FacebookAdsApi.init(token);
    return new MetaClient(accountId, log);
  }

  private account() {
    return new bizSdk.AdAccount(this.accountId);
  }

  /** Run an SDK call with backoff; logs every attempt. */
  private async call<T>(endpoint: string, method: string, fn: () => Promise<T>): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const started = Date.now();
      try {
        const result = await fn();
        await this.log({
          provider: 'meta', endpoint, method, status: 200,
          durationMs: Date.now() - started, error: null, retryCount: attempt,
        });
        return result;
      } catch (err) {
        lastError = err;
        const { code, status, message } = describeError(err);
        await this.log({
          provider: 'meta', endpoint, method, status,
          durationMs: Date.now() - started, error: message, retryCount: attempt,
        });
        const retryable = (code != null && RETRYABLE_CODES.has(code)) || status === 429 || (status != null && status >= 500);
        if (!retryable || attempt === MAX_RETRIES) break;
        const delay = Math.min(60_000, 1000 * 2 ** attempt) + Math.random() * 500;
        await new Promise((r) => setTimeout(r, delay));
      }
    }
    throw lastError;
  }

  async listCampaigns(): Promise<MetaCampaign[]> {
    const rows = await this.call('campaigns', 'GET', () =>
      collectCursor(this.account().getCampaigns(CAMPAIGN_FIELDS, { limit: 100 })),
    );
    return rows.map((r) => MetaCampaignSchema.parse(r));
  }

  async listAdSets(): Promise<MetaAdSet[]> {
    const rows = await this.call('adsets', 'GET', () =>
      collectCursor(this.account().getAdSets(ADSET_FIELDS, { limit: 200 })),
    );
    return rows.map((r) => MetaAdSetSchema.parse(r));
  }

  async listAds(): Promise<MetaAd[]> {
    const rows = await this.call('ads', 'GET', () =>
      collectCursor(this.account().getAds(AD_FIELDS, { limit: 500 })),
    );
    return rows.map((r) => MetaAdSchema.parse(r));
  }

  async getInsights(
    level: 'account' | 'campaign' | 'adset' | 'ad',
    since: string,
    until: string,
  ): Promise<MetaInsightRow[]> {
    const params = {
      level,
      time_range: { since, until },
      time_increment: 1, // daily breakdown
      limit: 500,
    };
    const rows = await this.call(`insights:${level}`, 'GET', () =>
      collectCursor(this.account().getInsights(INSIGHT_FIELDS, params)),
    );
    return rows.map((r) => MetaInsightRowSchema.parse(r));
  }

  async updateStatus(metaId: string, status: 'ACTIVE' | 'PAUSED') {
    return this.call(`update:${metaId}`, 'POST', async () => {
      const api = bizSdk.FacebookAdsApi.getDefaultApi();
      return (await api.call('POST', [metaId], { status })) as Record<string, unknown>;
    });
  }

  async updateDailyBudget(metaId: string, dailyBudgetCents: number) {
    return this.call(`update:${metaId}`, 'POST', async () => {
      const api = bizSdk.FacebookAdsApi.getDefaultApi();
      return (await api.call('POST', [metaId], { daily_budget: dailyBudgetCents })) as Record<string, unknown>;
    });
  }

  async duplicateAdSet(adSetMetaId: string, opts: { rename?: string }) {
    return this.call(`copy:${adSetMetaId}`, 'POST', async () => {
      const api = bizSdk.FacebookAdsApi.getDefaultApi();
      return (await api.call('POST', [adSetMetaId, 'copies'], {
        deep_copy: true,
        status_option: 'PAUSED', // duplicates always land paused for human review
        ...(opts.rename ? { rename_options: { rename_suffix: ` — ${opts.rename}` } } : {}),
      })) as Record<string, unknown>;
    });
  }
}

/** Drain an SDK cursor across pages into a plain array of raw objects. */
async function collectCursor(cursorPromise: Promise<any>): Promise<Record<string, unknown>[]> {
  let cursor = await cursorPromise;
  const out: Record<string, unknown>[] = [];
  for (;;) {
    for (const item of cursor) {
      out.push(typeof item?._data === 'object' ? item._data : item);
    }
    if (typeof cursor.hasNext === 'function' && cursor.hasNext()) {
      cursor = await cursor.next();
    } else {
      break;
    }
  }
  return out;
}

function describeError(err: unknown): { code: number | null; status: number | null; message: string } {
  const anyErr = err as any;
  const fbError = anyErr?.response?.error ?? anyErr?.error ?? anyErr;
  return {
    code: typeof fbError?.code === 'number' ? fbError.code : null,
    status: typeof anyErr?.status === 'number' ? anyErr.status : null,
    message: String(fbError?.message ?? anyErr?.message ?? err).slice(0, 1000),
  };
}
