import { isDemoMode } from '../config';
import type {
  AccountSettings,
  AnalysisRunInfo,
  CampaignDetail,
  CampaignSummary,
  Digest,
  ExecutedAction,
  OverviewData,
  QueueItem,
  Rule,
  StrategyNote,
} from '../types';

export interface ReviewResult {
  ok: boolean;
  status: QueueItem['status'];
  error?: string;
}

export interface DataSource {
  getAccount(): Promise<AccountSettings>;
  getOverview(): Promise<OverviewData>;
  listCampaigns(): Promise<CampaignSummary[]>;
  getCampaignDetail(metaId: string): Promise<CampaignDetail | null>;

  listQueue(): Promise<QueueItem[]>;
  reviewAction(id: string, decision: 'approve' | 'reject', note?: string): Promise<ReviewResult>;
  listExecuted(): Promise<ExecutedAction[]>;

  listRules(): Promise<Rule[]>;
  upsertRule(rule: Omit<Rule, 'id'> & { id?: string }): Promise<Rule>;
  deleteRule(id: string): Promise<void>;

  listNotes(): Promise<StrategyNote[]>;
  addNote(content: string): Promise<StrategyNote>;
  setNoteActive(id: string, active: boolean): Promise<void>;

  listDigests(): Promise<Digest[]>;
  listAnalysisRuns(): Promise<AnalysisRunInfo[]>;

  updateSettings(patch: Partial<Pick<AccountSettings, 'targetRoas' | 'dailyBudgetCeilingCents'>>): Promise<void>;
}

export async function getDataSource(): Promise<DataSource> {
  if (isDemoMode()) {
    const { demoSource } = await import('./demo');
    return demoSource;
  }
  const { supabaseSource } = await import('./supabase');
  return supabaseSource;
}
