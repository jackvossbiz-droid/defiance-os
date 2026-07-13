/** Results ("what we noticed"), the budget-aware plan, and household progress. */
import { useMemo, useState } from 'react'
import type { Action, AppState } from '../state'
import { queueFor, scoreAll } from '../state'
import { catalogById } from '../data/catalog'
import { RULES, displayScore, householdProgress, type ItemScore } from '../lib/scoring'
import type { InventoryItem } from '../types'
import { BandChip, Button, Card, DataClassChip, Disclaimer, Meter, SectionTitle } from '../ui'

const F_LABELS = ['never', 'rarely', 'weekly', 'about daily', 'several times a day']

const FLAG_LABELS: Record<string, string> = {
  heating_high: 'high heat / microwaving',
  heating_moderate: 'dishwasher / warm contact',
  visible_wear_abrasion: 'visible wear',
  age_over_5_years: 'over 5 years old',
  fat_or_acid_food_contact: 'oily or acidic food contact',
  aerosolizing_use: 'spray use',
  sealed_or_display_only: 'sealed / display only',
}

function explanation(item: InventoryItem, score: ItemScore, name: string): string {
  if (score.ire === null) return `${name} hasn't been assessed yet — no relevance estimate is shown until a reviewed assessment exists.`
  const top = score.pathwayScores.reduce((a, b) => (b.ire > a.ire ? b : a))
  const flags = score.factors.flags.map((f) => FLAG_LABELS[f]).filter(Boolean)
  const parts = [
    `its material (${item.materialLabel.toLowerCase()}) carries a demo evidence assessment of E${top.e} of 4 for the ${top.pathway} pathway`,
    `you use it ${F_LABELS[score.factors.fUsed]}${score.factors.fUnknown ? ' (assumed — you can correct this)' : ''}`,
  ]
  if (flags.length > 0) parts.push(`conditions that matter apply: ${flags.join(', ')}`)
  return `This estimate is where it is because ${parts.join('; ')}. It is an estimate of relevance, not a measurement of harm.`
}

export function Results({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const [openKey, setOpenKey] = useState<string | null>(null)
  const scores = useMemo(() => scoreAll(state.items), [state.items])

  if (state.items.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <SectionTitle sub="No items were confirmed, so there's nothing to estimate yet.">Nothing confirmed</SectionTitle>
        <Card>
          <p className="text-sm text-[var(--muted)]">Go back to the identification list and confirm at least one item to see how scoring works.</p>
        </Card>
        <Button onClick={() => dispatch({ type: 'GO', step: 'review' })}>Back to the list</Button>
      </div>
    )
  }

  const scored = state.items
    .filter((i) => scores.get(i.key)?.ire !== null)
    .sort((a, b) => (scores.get(b.key)!.ire ?? 0) - (scores.get(a.key)!.ire ?? 0))
  const unassessed = state.items.filter((i) => scores.get(i.key)?.ire === null)
  const goal = state.answers.goal

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="Sorted by estimated relevance. Tap any item to see exactly why — every number is explainable.">What we noticed</SectionTitle>
      {goal && (
        <p className="text-xs text-[var(--muted)]">
          Focus: <span className="font-medium text-[var(--ink)]">{goal}</span> — shapes wording and grouping only; it never changes scores.
        </p>
      )}
      {state.items.length < 3 && (
        <Card tone="soft">
          <p className="text-xs text-[var(--muted)]">Results improve with at least 3 confirmed items — this is a thin inventory.</p>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {scored.map((item) => {
          const score = scores.get(item.key)!
          const entry = catalogById(item.catalogId)
          const open = openKey === item.key
          const swapped = state.swaps.find((s) => s.itemKey === item.key)
          const belowThreshold = (score.ire ?? 0) < RULES.queueInclusion.minIre
          return (
            <Card key={item.key}>
              <button type="button" className="w-full text-left" onClick={() => setOpenKey(open ? null : item.key)} aria-expanded={open}>
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">
                    {entry.icon}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-medium leading-snug">{entry.name}</p>
                      <p className="num text-2xl font-semibold text-[var(--ink)]">{displayScore(score.ire ?? 0)}</p>
                    </div>
                    <Meter value={score.ire ?? 0} label={`Relevance estimate for ${entry.name}`} />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BandChip band={score.band} />
                      <DataClassChip cls="estimate" />
                      {swapped && (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                          {swapped.status === 'verified' ? 'Swap verified' : 'Swap pending rescan'}
                        </span>
                      )}
                      {belowThreshold && <span className="text-xs text-[var(--muted)]">Low relevance — no action suggested</span>}
                    </div>
                    {item.unknownFields.length > 0 && (
                      <p className="text-xs text-[var(--muted)]">
                        {item.unknownFields.length} unknown{item.unknownFields.length > 1 ? 's' : ''} — answering would improve confidence.
                      </p>
                    )}
                  </div>
                </div>
              </button>

              {open && (
                <div className="mt-4 space-y-4 border-t border-[var(--line)] pt-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Why this estimate</p>
                    <p className="text-sm leading-relaxed text-[var(--muted)]">{explanation(item, score, entry.name)}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold">The inputs</p>
                    <table className="w-full text-xs">
                      <tbody className="[&_td]:py-1 [&_td:first-child]:pr-2 [&_td:first-child]:text-[var(--muted)]">
                        <tr>
                          <td>Material</td>
                          <td>
                            {item.materialLabel} <DataClassChip cls="assumption" />
                          </td>
                        </tr>
                        <tr>
                          <td>Evidence Strength (E)</td>
                          <td className="num">
                            E{score.pathwayScores[0]?.e ?? '—'} of 4 · demo placeholder pending expert review <DataClassChip cls="evidence" />
                          </td>
                        </tr>
                        <tr>
                          <td>Frequency of Use (F)</td>
                          <td>
                            {F_LABELS[score.factors.fUsed]}
                            {score.factors.fUnknown ? ' (assumed)' : ''} <DataClassChip cls="assumption" />
                          </td>
                        </tr>
                        <tr>
                          <td>Use conditions (U)</td>
                          <td className="num">
                            ×{score.factors.u.toFixed(2)}
                            {score.factors.flags.length > 0 ? ` — ${score.factors.flags.map((f) => FLAG_LABELS[f]).join(', ')}` : ' — none reported'}
                          </td>
                        </tr>
                        <tr>
                          <td>Identification (IDC)</td>
                          <td className="num">
                            {(score.factors.idc * 100).toFixed(0)}% — {item.idSource === 'user_added' ? 'added by you' : item.idSource === 'user_confirmed' ? 'confirmed by you' : 'model'}
                          </td>
                        </tr>
                        <tr>
                          <td>Material confidence (MC)</td>
                          <td className="num">
                            {(score.factors.mc * 100).toFixed(0)}% —{' '}
                            {item.materialSource === 'unknown' ? 'unresolved' : item.materialSource === 'visual' ? 'visual inference' : item.materialSource === 'followup' ? 'your answer' : item.materialSource.replace('_', ' ')}
                          </td>
                        </tr>
                        <tr>
                          <td>Evidence freshness (DF)</td>
                          <td className="num">{(score.factors.df * 100).toFixed(0)}%</td>
                        </tr>
                        <tr>
                          <td>Knowledge completeness (K)</td>
                          <td className="num">
                            {(score.factors.k * 100).toFixed(0)}%{item.unknownFields.length > 0 ? ` — unknown: ${item.unknownFields.join(', ')}` : ''}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {score.pathwayScores.length > 0 && (
                    <div className="space-y-1 rounded-xl bg-[var(--surface-2)] p-3">
                      <p className="text-xs font-semibold">The evidence and its limits</p>
                      <p className="text-xs leading-relaxed text-[var(--muted)]">{score.pathwayScores[0].summary}</p>
                      <p className="text-xs leading-relaxed text-[var(--muted)]">
                        <span className="font-medium">Limitations:</span> {score.pathwayScores[0].limitation}
                      </p>
                    </div>
                  )}
                  {score.requiresTesting && (
                    <p className="rounded-xl bg-[var(--band-rt-soft)] p-3 text-xs leading-relaxed text-[var(--band-rt)]">
                      This one genuinely can't be resolved by looking or by a question — only lab testing settles it. The estimate stays cautious
                      rather than guessing.
                    </p>
                  )}
                  <Disclaimer />
                </div>
              )}
            </Card>
          )
        })}

        {unassessed.map((item) => {
          const entry = catalogById(item.catalogId)
          return (
            <Card key={item.key} tone="soft">
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                  {entry.icon}
                </span>
                <div>
                  <p className="font-medium">{entry.name}</p>
                  <p className="text-xs text-[var(--muted)]">Not yet assessed — we show nothing rather than invent a number.</p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Disclaimer />
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'review' })}>
          Back
        </Button>
        <Button onClick={() => dispatch({ type: 'GO', step: 'plan' })}>Build my plan</Button>
      </div>
    </div>
  )
}

export function Plan({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const [customBudget, setCustomBudget] = useState('')
  const [budgetError, setBudgetError] = useState<string | null>(null)
  const scores = useMemo(() => scoreAll(state.items), [state.items])
  const queue = useMemo(() => queueFor(state.items, scores, state.budgetUsd), [state.items, scores, state.budgetUsd])

  const deferred = queue.queue.filter((c) => c.suppression === 'budget_deferred')
  const inQueueRest = queue.queue.filter((c) => !c.selectedInPlan && c.suppression !== 'budget_deferred')

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="Free habit changes come first, then the swaps that buy the most estimated relevance per dollar — inside your budget.">
        Your plan
      </SectionTitle>

      <Card>
        <div className="space-y-3">
          <p className="text-sm font-medium">Replacement budget</p>
          <div className="flex flex-wrap items-center gap-2">
            {[25, 50, 100].map((b) => (
              <Button key={b} small variant={state.budgetUsd === b ? 'primary' : 'ghost'} onClick={() => dispatch({ type: 'SET_BUDGET', budgetUsd: b })}>
                ${b}
              </Button>
            ))}
            <div className="flex items-center gap-1">
              <label htmlFor="custom-budget" className="sr-only">
                Custom budget in dollars
              </label>
              <input
                id="custom-budget"
                inputMode="numeric"
                placeholder="Custom"
                value={customBudget}
                onChange={(e) => setCustomBudget(e.target.value)}
                className="num w-24 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1.5 text-sm"
              />
              <Button
                small
                variant="ghost"
                onClick={() => {
                  const n = Number(customBudget)
                  if (!customBudget.trim() || !Number.isFinite(n) || n < 0 || n > 10000) {
                    setBudgetError('Enter a dollar amount between 0 and 10,000.')
                    return
                  }
                  setBudgetError(null)
                  dispatch({ type: 'SET_BUDGET', budgetUsd: n })
                }}
              >
                Set
              </Button>
            </div>
          </div>
          {budgetError && (
            <p className="text-xs text-[var(--band-med)]" role="alert">
              {budgetError}
            </p>
          )}
          <p className="num text-xs text-[var(--muted)]">
            Current budget ${state.budgetUsd} · plan uses ${queue.planCostUsd}
          </p>
        </div>
      </Card>

      {queue.plan.length === 0 ? (
        <Card tone="soft">
          <p className="text-sm text-[var(--muted)]">
            Nothing rose above the action threshold — that's a fine result. We suggest changes only when they're worth your money.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Do these first</p>
          {queue.plan.map((c, i) => {
            const done = state.swaps.find((s) => s.itemKey === c.itemKey)
            return (
              <Card key={c.action.id}>
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--on-accent)]" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="font-medium leading-snug">{c.action.label}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {c.itemName} · {c.action.costUsd === 0 ? 'Free' : `$${c.action.costUsd} (estimate)`}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">{c.action.note}</p>
                    <p className="num text-xs text-[var(--muted)]">
                      Why this order: relevance {displayScore(c.ire)} · ease {(c.action.avoidability * 100).toFixed(0)}% ·{' '}
                      <BandChip band={c.band} />
                    </p>
                    {done ? (
                      <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                        {done.status === 'verified' ? 'Done — verified' : 'Done — pending rescan'}
                      </span>
                    ) : (
                      <Button small onClick={() => dispatch({ type: 'COMPLETE_ACTION', itemKey: c.itemKey, actionId: c.action.id })}>
                        Mark done
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {deferred.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Next up when budget allows</p>
          {deferred.map((c) => (
            <Card key={c.action.id} tone="soft">
              <p className="text-sm">{c.action.label}</p>
              <p className="num text-xs text-[var(--muted)]">
                {c.itemName} · ${c.action.costUsd} — kept visible, never hidden
              </p>
            </Card>
          ))}
        </div>
      )}

      {inQueueRest.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Also in your queue</p>
          {inQueueRest.map((c) => (
            <Card key={c.action.id} tone="soft">
              <p className="text-sm">{c.action.label}</p>
              <p className="text-xs text-[var(--muted)]">
                {c.itemName}
                {c.suppression === 'diversity_demoted' ? ' · moved down so one category doesn’t fill the list' : ''}
              </p>
            </Card>
          ))}
        </div>
      )}

      {queue.belowThreshold.length > 0 && (
        <p className="text-xs text-[var(--muted)]">
          No action suggested for: {queue.belowThreshold.map((b) => b.itemName).join(', ')} — low estimated relevance. Replacing everything is
          exactly what we don't recommend.
        </p>
      )}

      <Disclaimer />
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'results' })}>
          Back
        </Button>
        <Button onClick={() => dispatch({ type: 'GO', step: 'progress' })}>Track progress</Button>
      </div>
    </div>
  )
}

export function Progress({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const baseline = state.baseline ?? []
  const verified = householdProgress(baseline, state.swaps, { onlyVerified: true })
  const provisional = householdProgress(baseline, state.swaps, { onlyVerified: false })
  const pendingCount = state.swaps.filter((s) => s.status === 'pending_rescan').length
  const pendingDelta = provisional.hps - verified.hps

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="Progress is the share of your identified, addressable relevance you've addressed — a to-do-list metric, not a health measurement.">
        Household progress
      </SectionTitle>

      <Card>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-medium">Addressed so far</p>
            <p className="num text-4xl font-semibold">
              {displayScore(verified.hps)}
              <span className="text-base font-normal text-[var(--muted)]"> / 100</span>
            </p>
          </div>
          <Meter value={verified.hps} label="Household progress" />
          <div className="flex flex-wrap items-center gap-2">
            <BandChip band={verified.band} />
            {pendingCount > 0 && (
              <span className="num rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-xs text-[var(--muted)]">
                +{displayScore(pendingDelta)} pending rescan
              </span>
            )}
          </div>
          <Disclaimer />
        </div>
      </Card>

      {state.swaps.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Your changes</p>
          {state.swaps.map((s) => (
            <Card key={s.itemKey} tone="soft">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm leading-snug">{s.label}</p>
                  <p className="num text-xs text-[var(--muted)]">
                    relevance {displayScore(s.preIre)} → {displayScore(s.postIre)} {s.status === 'verified' ? '· verified' : '· pending rescan'}
                  </p>
                </div>
                {s.status === 'pending_rescan' && (
                  <Button small variant="subtle" onClick={() => dispatch({ type: 'UNDO_SWAP', itemKey: s.itemKey })}>
                    Undo
                  </Button>
                )}
              </div>
            </Card>
          ))}
          {pendingCount > 0 && (
            <Button onClick={() => dispatch({ type: 'SIMULATE_RESCAN' })}>Simulate rescan to verify ({pendingCount})</Button>
          )}
        </div>
      ) : (
        <Card tone="soft">
          <p className="text-sm text-[var(--muted)]">No changes yet. Mark an action done in your plan and it will show up here — progress moves once a rescan verifies it.</p>
        </Card>
      )}

      {state.changelog.length > 0 && (
        <div className="space-y-1">
          <p className="text-sm font-semibold">Changelog</p>
          <ul className="space-y-1 text-xs text-[var(--muted)]">
            {state.changelog.map((c, i) => (
              <li key={i}>· {c}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'plan' })}>
          Back
        </Button>
        <Button variant="subtle" onClick={() => dispatch({ type: 'RESET' })}>
          Restart demo
        </Button>
      </div>
    </div>
  )
}
