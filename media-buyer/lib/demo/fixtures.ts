/**
 * Deterministic fake Meta data. Powers DEMO_MODE and scripts/seed.ts, so the
 * full UI is testable with zero API access. Same seed → same data.
 */
import type { AccountSettings, DailyMetric, Digest, QueueItem, Rule, StrategyNote } from '../types';

// mulberry32 — tiny seeded PRNG so fixtures are stable across builds.
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FixtureAd {
  metaId: string;
  adSetMetaId: string;
  name: string;
  status: string;
  personality: Personality;
}
export interface FixtureAdSet {
  metaId: string;
  campaignMetaId: string;
  name: string;
  status: string;
  dailyBudgetCents: number;
  ads: FixtureAd[];
  targetingSummary: Record<string, unknown>;
}
export interface FixtureCampaign {
  metaId: string;
  name: string;
  objective: string;
  status: string;
  isProtected: boolean;
  dailyBudgetCents: number | null;
  adSets: FixtureAdSet[];
}

type Personality = 'winner' | 'steady' | 'fatigued' | 'loser';

const PROFILE: Record<
  Personality,
  { spend: number; roas: [number, number]; ctr: [number, number]; freq: [number, number]; drift: number }
> = {
  // drift: per-day multiplicative trend applied across the 60-day history
  winner: { spend: 9500, roas: [3.2, 4.4], ctr: [0.021, 0.032], freq: [1.4, 2.1], drift: 1.004 },
  steady: { spend: 6000, roas: [2.2, 2.9], ctr: [0.013, 0.02], freq: [1.6, 2.4], drift: 1.0 },
  fatigued: { spend: 7000, roas: [1.4, 2.3], ctr: [0.009, 0.018], freq: [2.8, 4.4], drift: 0.988 },
  loser: { spend: 3200, roas: [0, 0.9], ctr: [0.005, 0.011], freq: [1.8, 2.6], drift: 0.997 },
};

export const DEMO_ACCOUNT: AccountSettings = {
  metaAccountId: 'act_120211234567890',
  name: 'Vanguard Supply Co.',
  currency: 'USD',
  targetRoas: 2.5,
  dailyBudgetCeilingCents: 60000,
  timezone: 'America/New_York',
};

export const DEMO_CAMPAIGNS: FixtureCampaign[] = [
  {
    metaId: 'c-2001', name: 'Prospecting — Broad | Purchase', objective: 'OUTCOME_SALES',
    status: 'ACTIVE', isProtected: false, dailyBudgetCents: null,
    adSets: [
      {
        metaId: 'as-3001', campaignMetaId: 'c-2001', name: 'Broad 25-54 | Advantage+', status: 'ACTIVE',
        dailyBudgetCents: 12000, targetingSummary: { age: '25-54', geo: 'US', type: 'broad' },
        ads: [
          { metaId: 'ad-4001', adSetMetaId: 'as-3001', name: 'UGC Testimonial — "Field Test" v3', status: 'ACTIVE', personality: 'winner' },
          { metaId: 'ad-4002', adSetMetaId: 'as-3001', name: 'Static — Product Grid Spring', status: 'ACTIVE', personality: 'steady' },
          { metaId: 'ad-4003', adSetMetaId: 'as-3001', name: 'Video — Founder Story 60s', status: 'ACTIVE', personality: 'loser' },
        ],
      },
      {
        metaId: 'as-3002', campaignMetaId: 'c-2001', name: 'Interest Stack — Outdoors', status: 'ACTIVE',
        dailyBudgetCents: 8000, targetingSummary: { age: '25-54', geo: 'US', interests: ['hiking', 'camping'] },
        ads: [
          { metaId: 'ad-4004', adSetMetaId: 'as-3002', name: 'Carousel — Bestsellers Q2', status: 'ACTIVE', personality: 'steady' },
          { metaId: 'ad-4005', adSetMetaId: 'as-3002', name: 'UGC — Unboxing 15s', status: 'ACTIVE', personality: 'fatigued' },
        ],
      },
    ],
  },
  {
    metaId: 'c-2002', name: 'Retargeting — 30d Engagers', objective: 'OUTCOME_SALES',
    status: 'ACTIVE', isProtected: false, dailyBudgetCents: 15000,
    adSets: [
      {
        metaId: 'as-3003', campaignMetaId: 'c-2002', name: 'WCA 30d + IG Engagers', status: 'ACTIVE',
        dailyBudgetCents: 15000, targetingSummary: { audience: 'warm', window: '30d' },
        ads: [
          { metaId: 'ad-4006', adSetMetaId: 'as-3003', name: 'DPA — Catalog Retarget', status: 'ACTIVE', personality: 'winner' },
          { metaId: 'ad-4007', adSetMetaId: 'as-3003', name: 'Static — 10% Offer', status: 'ACTIVE', personality: 'fatigued' },
        ],
      },
    ],
  },
  {
    metaId: 'c-2003', name: 'Creative Testing — Q3 Hooks', objective: 'OUTCOME_SALES',
    status: 'ACTIVE', isProtected: false, dailyBudgetCents: null,
    adSets: [
      {
        metaId: 'as-3004', campaignMetaId: 'c-2003', name: 'Test Cell A — Hook Variants', status: 'ACTIVE',
        dailyBudgetCents: 5000, targetingSummary: { age: '21-65', geo: 'US', type: 'broad-test' },
        ads: [
          { metaId: 'ad-4008', adSetMetaId: 'as-3004', name: 'Hook A — "Stop overpaying"', status: 'ACTIVE', personality: 'steady' },
          { metaId: 'ad-4009', adSetMetaId: 'as-3004', name: 'Hook B — "3 mistakes" ', status: 'ACTIVE', personality: 'loser' },
          { metaId: 'ad-4010', adSetMetaId: 'as-3004', name: 'Hook C — POV Demo', status: 'ACTIVE', personality: 'winner' },
        ],
      },
    ],
  },
  {
    metaId: 'c-2004', name: 'Brand — Always On (protected)', objective: 'OUTCOME_AWARENESS',
    status: 'ACTIVE', isProtected: true, dailyBudgetCents: 4000,
    adSets: [
      {
        metaId: 'as-3005', campaignMetaId: 'c-2004', name: 'Brand Reach — US', status: 'ACTIVE',
        dailyBudgetCents: 4000, targetingSummary: { audience: 'brand', geo: 'US' },
        ads: [{ metaId: 'ad-4011', adSetMetaId: 'as-3005', name: 'Brand Film 30s', status: 'ACTIVE', personality: 'steady' }],
      },
    ],
  },
];

const DAYS = 60;

/** Daily metrics for every ad, rolled up to ad set, campaign, and account. */
export function generateDailyMetrics(today = new Date()): DailyMetric[] {
  const rows: DailyMetric[] = [];
  const rand = prng(0xc0ffee);
  const ads = DEMO_CAMPAIGNS.flatMap((c) => c.adSets.flatMap((s) => s.ads));

  // Per-ad daily rows
  const adRows = new Map<string, DailyMetric[]>();
  for (const ad of ads) {
    const p = PROFILE[ad.personality];
    const series: DailyMetric[] = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const age = DAYS - 1 - i; // 0 = oldest
      const trend = Math.pow(p.drift, age);
      const weekend = [0, 6].includes(d.getDay()) ? 0.85 : 1;
      const noise = 0.75 + rand() * 0.5;
      // Today is a partial day (~55% through)
      const partial = i === 0 ? 0.55 : 1;

      const spendCents = Math.round(p.spend * weekend * noise * partial * (0.9 + trend * 0.1));
      const ctr = lerp(p.ctr, rand()) * (ad.personality === 'fatigued' ? Math.pow(0.985, age) : 1);
      const cpmCents = Math.round(900 + rand() * 700);
      const impressions = Math.max(1, Math.round((spendCents / cpmCents) * 1000));
      const clicks = Math.round(impressions * ctr);
      const roas = Math.max(0, lerp(p.roas, rand()) * trend);
      const purchaseValueCents = Math.round(spendCents * roas);
      const aov = 6800 + rand() * 2500;
      const purchases = purchaseValueCents > 0 ? Math.max(roas > 0.3 ? 1 : 0, Math.round(purchaseValueCents / aov)) : 0;
      const frequency = lerp(p.freq, rand()) * (ad.personality === 'fatigued' ? 1 + age * 0.012 : 1);

      series.push({
        level: 'ad', entityMetaId: ad.metaId, date,
        spendCents, impressions, clicks, purchases,
        purchaseValueCents, frequency: round2(frequency),
      });
    }
    adRows.set(ad.metaId, series);
    rows.push(...series);
  }

  // Roll up
  const rollup = (level: DailyMetric['level'], entityMetaId: string, children: DailyMetric[][]) => {
    for (let i = 0; i < DAYS; i++) {
      const parts = children.map((c) => c[i]);
      const spend = sum(parts, 'spendCents');
      rows.push({
        level, entityMetaId, date: parts[0].date,
        spendCents: spend,
        impressions: sum(parts, 'impressions'),
        clicks: sum(parts, 'clicks'),
        purchases: sum(parts, 'purchases'),
        purchaseValueCents: sum(parts, 'purchaseValueCents'),
        frequency: round2(
          parts.reduce((a, p) => a + (p.frequency ?? 0) * p.spendCents, 0) / Math.max(1, spend),
        ),
      });
    }
  };

  const adSetSeries = new Map<string, DailyMetric[]>();
  for (const c of DEMO_CAMPAIGNS) {
    for (const s of c.adSets) {
      rollup('ad_set', s.metaId, s.ads.map((a) => adRows.get(a.metaId)!));
      adSetSeries.set(s.metaId, rows.slice(-DAYS));
    }
  }
  const campaignSeries = new Map<string, DailyMetric[]>();
  for (const c of DEMO_CAMPAIGNS) {
    rollup('campaign', c.metaId, c.adSets.map((s) => adSetSeries.get(s.metaId)!));
    campaignSeries.set(c.metaId, rows.slice(-DAYS));
  }
  rollup('account', '', DEMO_CAMPAIGNS.map((c) => campaignSeries.get(c.metaId)!));

  return rows;
}

function lerp([lo, hi]: [number, number], t: number) {
  return lo + (hi - lo) * t;
}
function sum(parts: DailyMetric[], key: keyof Pick<DailyMetric, 'spendCents' | 'impressions' | 'clicks' | 'purchases' | 'purchaseValueCents'>) {
  return parts.reduce((a, p) => a + p[key], 0);
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}

// ── Queue, rules, notes, digest ──────────────────────────────────────────────

export const DEMO_QUEUE: Omit<QueueItem, 'targetSpark'>[] = [
  {
    id: 'q-01', source: 'ai', type: 'pause_ad', targetLevel: 'ad',
    targetMetaId: 'ad-4003', targetName: 'Video — Founder Story 60s',
    currentState: { status: 'ACTIVE', spend_7d: '$212.40', purchases_7d: 0, roas_7d: 0.31 },
    proposedChange: { status: 'PAUSED' },
    reasoning:
      'This ad has spent $212 over the last 7 days with zero purchases and a 0.31 ROAS over 30 days — far below the 2.5 target. CTR (0.74%) is the weakest in the ad set and trending down. The budget it consumes would be better absorbed by "UGC Testimonial — Field Test v3", which holds a 3.8 ROAS in the same ad set.',
    confidence: 'high',
    estimatedImpact: 'Reallocates ~$30/day of spend; projected +0.2 blended account ROAS.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
  {
    id: 'q-02', source: 'ai', type: 'increase_budget', targetLevel: 'ad_set',
    targetMetaId: 'as-3003', targetName: 'WCA 30d + IG Engagers',
    currentState: { daily_budget: '$150.00', roas_7d: 3.6, spend_7d: '$1,012.55' },
    proposedChange: { daily_budget: '$180.00', change_pct: 20 },
    reasoning:
      'Retargeting ad set is the account\'s most efficient spender: 3.6 ROAS over 7d, 3.9 over 3d, with stable frequency (2.1) and improving CTR. It has headroom before audience saturation — a +20% budget increase (the daily safety cap) should scale profitably.',
    confidence: 'medium',
    estimatedImpact: '+$30/day spend at ~3.4 projected ROAS → ~+$100/day revenue.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
  {
    id: 'q-03', source: 'ai', type: 'flag_creative_fatigue', targetLevel: 'ad',
    targetMetaId: 'ad-4007', targetName: 'Static — 10% Offer',
    currentState: { frequency_7d: 4.1, ctr_trend: 'declining 3 weeks', roas_7d: 1.7 },
    proposedChange: { flag: 'creative_fatigue' },
    reasoning:
      'Frequency has climbed to 4.1 (above the 3.5 threshold) while CTR declined for three consecutive weeks (1.6% → 0.9%). Classic fatigue in a warm audience. ROAS is still above 1.5, so pausing is premature — but a replacement creative should enter rotation within a week.',
    confidence: 'high',
    estimatedImpact: 'Prevents projected ~15% weekly ROAS decay in the retargeting stack.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
  {
    id: 'q-04', source: 'ai', type: 'recommend_new_creative', targetLevel: 'ad_set',
    targetMetaId: 'as-3003', targetName: 'WCA 30d + IG Engagers',
    currentState: { active_ads: 2, fatigued_ads: 1 },
    proposedChange: {
      hook: '"You looked. It\'s still here — and it ships free this week."',
      angle: 'Direct-response retargeting copy acknowledging the revisit, urgency via free-shipping window instead of a discount, protecting margin vs. the fatiguing 10%-off static.',
      format: 'Static + 15s cutdown pair',
    },
    reasoning:
      'The retargeting stack leans on a discount creative that is fatiguing. A non-discount urgency angle protects margin and refreshes the audience. Pair a static with a 15s cutdown so placements stay covered.',
    confidence: 'medium',
    estimatedImpact: 'Restores retargeting CTR toward the 1.5%+ baseline without discount margin cost.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
  {
    id: 'q-05', source: 'rule', ruleName: 'Kill zero-purchase spenders', type: 'pause_ad',
    targetLevel: 'ad', targetMetaId: 'ad-4009', targetName: 'Hook B — "3 mistakes"',
    currentState: { spend_7d: '$96.10', purchases_7d: 0 },
    proposedChange: { status: 'PAUSED' },
    reasoning: 'Rule triggered: spend over 7d ≥ $50 with 0 purchases.',
    confidence: 'high',
    estimatedImpact: 'Stops ~$14/day of unproductive test spend.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
  {
    id: 'q-06', source: 'ai', type: 'duplicate_winner', targetLevel: 'ad_set',
    targetMetaId: 'as-3001', targetName: 'Broad 25-54 | Advantage+',
    currentState: { roas_7d: 3.1, top_ad: 'UGC Testimonial — "Field Test" v3' },
    proposedChange: { new_audience: 'Lookalike 3% — Purchasers 180d', initial_daily_budget: '$60.00' },
    reasoning:
      'The broad prospecting cell is consistently above target with the UGC testimonial doing the heavy lifting. Duplicating the ad set against a 3% purchaser lookalike diversifies delivery and derisks the single-cell dependency. Started at $60/day, well under the account ceiling.',
    confidence: 'low',
    estimatedImpact: 'New scaling lane; expect 1.8–2.5 ROAS during learning.',
    status: 'pending', reviewNote: null, createdAt: new Date().toISOString(),
  },
];

export const DEMO_RULES: Rule[] = [
  {
    id: 'r-01', name: 'Kill zero-purchase spenders', isEnabled: true, level: 'ad',
    metric: 'spend', window: '7d', operator: 'gte', threshold: 50,
    actionType: 'pause_ad', actionParams: { require_zero_purchases: true },
    autopilot: false, cooldownHours: 72,
  },
  {
    id: 'r-02', name: 'Fatigue watch — frequency', isEnabled: true, level: 'ad',
    metric: 'frequency', window: '7d', operator: 'gt', threshold: 3.5,
    actionType: 'flag_creative_fatigue', actionParams: null,
    autopilot: false, cooldownHours: 168,
  },
  {
    id: 'r-03', name: 'Trim budgets under 1.0 ROAS', isEnabled: false, level: 'ad_set',
    metric: 'roas', window: '3d', operator: 'lt', threshold: 1.0,
    actionType: 'decrease_budget', actionParams: { budget_change_pct: -20 },
    autopilot: false, cooldownHours: 48,
  },
];

export const DEMO_NOTES: StrategyNote[] = [
  {
    id: 'n-01',
    content:
      'Q3 priority is scaling retargeting profitably before the fall launch. Do not scale prospecting past $250/day total until the new creative batch lands (ETA July 15). Brand campaign is untouchable — contractual media commitment.',
    isActive: true,
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: 'n-02',
    content: 'AOV is ~$72. Anything below 1.4 ROAS is underwater after COGS and shipping.',
    isActive: true,
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

export function demoDigest(today = new Date()): Digest {
  const date = today.toISOString().slice(0, 10);
  return {
    id: 'd-01',
    date,
    emailSent: true,
    createdAt: today.toISOString(),
    contentMd: [
      `**What happened yesterday.** The account spent $312 at a blended 2.7 ROAS — just above the 2.5 target. Retargeting carried the day again (3.6 ROAS on $145), while prospecting hovered at 2.1 and the Q3 hook test burned $41 with a single purchase.`,
      ``,
      `**What changed.** Nothing was executed in the last 24h; three proposals from the July 6 run are still awaiting review. Frequency on "Static — 10% Offer" crossed 4.0 for the first time.`,
      ``,
      `**What's proposed today.** Six actions are queued: pause two zero-purchase ads, +20% on the retargeting ad set, a fatigue flag, one new creative brief, and a lookalike duplication of the winning broad cell. The budget moves stay within daily safety caps.`,
      ``,
      `**One thing to worry about.** The retargeting stack depends on two creatives and one of them is visibly fatiguing. If the replacement creative slips past next week, expect the account's best ROAS engine to decay 10–15% weekly.`,
    ].join('\n'),
  };
}
