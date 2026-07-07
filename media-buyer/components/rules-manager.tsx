'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from './ui/badge';
import type { Rule } from '@/lib/types';

const EMPTY: Omit<Rule, 'id'> = {
  name: '',
  isEnabled: true,
  level: 'ad',
  metric: 'spend',
  window: '7d',
  operator: 'gte',
  threshold: 50,
  actionType: 'pause_ad',
  actionParams: null,
  autopilot: false,
  cooldownHours: 72,
};

const INPUT = 'rounded-md border border-surface-border bg-surface px-2 py-1.5 text-xs text-ink focus:border-accent focus:outline-none';

export function RulesManager({ initialRules }: { initialRules: Rule[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Omit<Rule, 'id'>>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) => setDraft((d) => ({ ...d, [k]: v }));

  async function save() {
    setBusy(true);
    setError(null);
    const needsPct = draft.actionType === 'increase_budget' || draft.actionType === 'decrease_budget';
    const body = {
      ...draft,
      threshold: Number(draft.threshold),
      actionParams: needsPct
        ? { budget_change_pct: draft.actionType === 'decrease_budget' ? -20 : 20 }
        : draft.actionParams,
    };
    const res = await fetch('/api/rules', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const out = await res.json();
    if (!out.ok) setError(out.error ?? 'Save failed');
    else setDraft(EMPTY);
    setBusy(false);
    router.refresh();
  }

  async function toggle(rule: Rule) {
    await fetch('/api/rules', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...rule, isEnabled: !rule.isEnabled }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    await fetch(`/api/rules?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-surface-border bg-surface-raised">
        <table className="w-full text-[13px]">
          <tbody>
            {initialRules.map((r) => (
              <tr key={r.id} className="border-b border-surface-border/60 last:border-0">
                <td className="px-3 py-2.5">
                  <div className="font-medium text-ink">{r.name}</div>
                  <div className="mt-0.5 text-2xs text-ink-faint">
                    IF {r.level.replace('_', ' ')} {r.metric} over {r.window} {r.operator} {r.threshold} THEN{' '}
                    {r.actionType.replace(/_/g, ' ')} · cooldown {r.cooldownHours}h
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex justify-end gap-1.5">
                    {r.autopilot && <Badge tone="amber">autopilot</Badge>}
                    <Badge tone={r.isEnabled ? 'green' : 'neutral'}>{r.isEnabled ? 'enabled' : 'disabled'}</Badge>
                  </div>
                </td>
                <td className="w-36 px-3 py-2.5 text-right text-2xs">
                  <button onClick={() => toggle(r)} className="text-ink-muted hover:text-ink">
                    {r.isEnabled ? 'disable' : 'enable'}
                  </button>
                  <button onClick={() => remove(r.id)} className="ml-3 text-neg/80 hover:text-neg">
                    delete
                  </button>
                </td>
              </tr>
            ))}
            {initialRules.length === 0 && (
              <tr><td className="px-3 py-6 text-center text-xs text-ink-faint">No rules yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-surface-border bg-surface-raised p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">New rule</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <input
            className={`${INPUT} w-56`}
            placeholder="Rule name"
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
          />
          <span>IF</span>
          <select className={INPUT} value={draft.level} onChange={(e) => set('level', e.target.value as Rule['level'])}>
            <option value="campaign">campaign</option><option value="ad_set">ad set</option><option value="ad">ad</option>
          </select>
          <select className={INPUT} value={draft.metric} onChange={(e) => set('metric', e.target.value)}>
            {['spend', 'roas', 'ctr', 'frequency', 'purchases', 'cpc'].map((m) => <option key={m}>{m}</option>)}
          </select>
          <span>over</span>
          <select className={INPUT} value={draft.window} onChange={(e) => set('window', e.target.value as Rule['window'])}>
            {['today', 'yesterday', '3d', '7d', '30d'].map((w) => <option key={w}>{w}</option>)}
          </select>
          <select className={INPUT} value={draft.operator} onChange={(e) => set('operator', e.target.value as Rule['operator'])}>
            <option value="gt">&gt;</option><option value="gte">≥</option>
            <option value="lt">&lt;</option><option value="lte">≤</option>
          </select>
          <input
            type="number"
            className={`${INPUT} tnum w-24`}
            value={draft.threshold}
            onChange={(e) => set('threshold', Number(e.target.value))}
          />
          <span>THEN</span>
          <select className={INPUT} value={draft.actionType} onChange={(e) => set('actionType', e.target.value as Rule['actionType'])}>
            <option value="pause_ad">pause ad</option>
            <option value="pause_ad_set">pause ad set</option>
            <option value="decrease_budget">decrease budget −20%</option>
            <option value="increase_budget">increase budget +20%</option>
            <option value="flag_creative_fatigue">flag creative fatigue</option>
          </select>
          <label className="ml-1 flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={draft.autopilot}
              onChange={(e) => set('autopilot', e.target.checked)}
              className="accent-[#7c8cf8]"
            />
            autopilot
          </label>
          <button
            onClick={save}
            disabled={busy || !draft.name}
            className="ml-auto rounded-md border border-accent/40 bg-accent/10 px-3 py-1.5 font-medium text-accent hover:bg-accent/20 disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Add rule'}
          </button>
        </div>
        {draft.autopilot && (
          <p className="mt-2 text-2xs text-warn">
            Autopilot only ever applies to low-risk action types (pause zero-purchase ad, fatigue flag); everything
            else still requires approval regardless of this toggle.
          </p>
        )}
        {error && <p className="mt-2 text-2xs text-neg">{error}</p>}
      </div>
    </div>
  );
}
