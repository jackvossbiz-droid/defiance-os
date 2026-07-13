/** The simulated guided Kitchen Scan, identification review, and Follow-up Questions. */
import { useEffect, useState } from 'react'
import type { Action, AppState } from '../state'
import { addableCatalogEntries, detectedByKey } from '../state'
import { CAPTURE_SCRIPT, DETECTED } from '../data/scenario'
import { CATALOG, catalogById } from '../data/catalog'
import { Button, Card, OptionList, SectionTitle } from '../ui'

export function ScanSim({ dispatch }: { dispatch: (a: Action) => void }) {
  const [captured, setCaptured] = useState(0)
  const [identifying, setIdentifying] = useState(false)

  useEffect(() => {
    if (!identifying) return
    const t = setTimeout(() => {
      dispatch({ type: 'SCAN_DONE' })
      dispatch({ type: 'GO', step: 'review' })
    }, 1400)
    return () => clearTimeout(t)
  }, [identifying, dispatch])

  if (identifying) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center" role="status" aria-live="polite">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--surface-2)] border-t-[var(--accent)]" aria-hidden="true" />
        <p className="font-medium">Identifying visible items…</p>
        <p className="max-w-[36ch] text-sm text-[var(--muted)]">
          Matching photos against the item catalog. The camera identifies visible products and probable materials — nothing microscopic.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="Photo-first: 8 guided shots cover a typical kitchen. In this demo, captures are simulated — your camera is never used.">
        Guided Kitchen Scan
      </SectionTitle>
      <Card>
        <ol className="space-y-2">
          {CAPTURE_SCRIPT.map((prompt, i) => {
            const done = i < captured
            const active = i === captured
            return (
              <li key={prompt} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm ${active ? 'bg-[var(--accent-soft)]' : ''}`}>
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    done ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface-2)] text-[var(--muted)]'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span className={done ? 'text-[var(--muted)] line-through' : ''}>{prompt}</span>
              </li>
            )
          })}
        </ol>
      </Card>
      <p className="text-xs text-[var(--muted)]">
        {captured} of {CAPTURE_SCRIPT.length} shots · photos would upload to private storage over signed links; a guided-video mode arrives later.
      </p>
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'questionnaire' })}>
          Back
        </Button>
        {captured < CAPTURE_SCRIPT.length ? (
          <Button onClick={() => setCaptured(captured + 1)}>Simulate shot {captured + 1}</Button>
        ) : (
          <Button onClick={() => setIdentifying(true)}>Identify items</Button>
        )}
      </div>
    </div>
  )
}

export function Review({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const [correctingKey, setCorrectingKey] = useState<string | null>(null)
  const [addSelection, setAddSelection] = useState('')
  const [addError, setAddError] = useState<string | null>(null)

  const decided = DETECTED.filter((d) => state.decisions[d.key]?.kind !== 'pending').length
  const allDecided = decided === DETECTED.length
  const addable = addableCatalogEntries([]).filter((c) => !DETECTED.some((d) => d.catalogId === c.id))

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="You have the final say on every identification. Confirm, correct, or remove each item — corrections also teach the system.">
        Here's what we think we saw
      </SectionTitle>

      <div className="flex flex-col gap-3">
        {DETECTED.map((d) => {
          const entry = catalogById(d.catalogId)
          const decision = state.decisions[d.key]
          const lowConfidence = d.modelIdc < 0.6
          return (
            <Card key={d.key} tone={decision.kind === 'removed' ? 'soft' : 'default'}>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">
                    {entry.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">{d.modelLabel}</p>
                    <p className="num text-xs text-[var(--muted)]">
                      Model confidence {(d.modelIdc * 100).toFixed(0)}%{lowConfidence ? ' — not sure about this one' : ''}
                    </p>
                  </div>
                </div>

                {decision.kind === 'pending' && (
                  <>
                    {d.proposedFlags.includes('visible_wear_abrasion') && (
                      <p className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
                        The coating looks scratched. Confirming includes that observation; you can also confirm the item without it.
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button small onClick={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'confirmed', wearConfirmed: d.proposedFlags.length > 0 } })}>
                        {d.proposedFlags.includes('visible_wear_abrasion') ? 'Yes, and it is scratched' : "Yes, that's right"}
                      </Button>
                      {d.proposedFlags.includes('visible_wear_abrasion') && (
                        <Button small variant="ghost" onClick={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'confirmed', wearConfirmed: false } })}>
                          Yes, but not scratched
                        </Button>
                      )}
                      <Button small variant="ghost" onClick={() => setCorrectingKey(correctingKey === d.key ? null : d.key)}>
                        Wrong item
                      </Button>
                      <Button small variant="subtle" onClick={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'removed' } })}>
                        Remove
                      </Button>
                    </div>
                    {correctingKey === d.key && (
                      <div className="space-y-2 rounded-xl border border-[var(--line)] p-3">
                        <label className="block text-xs font-medium">What is it really?</label>
                        <select
                          className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-2 text-sm"
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) {
                              dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'corrected', toCatalogId: e.target.value } })
                              setCorrectingKey(null)
                            }
                          }}
                        >
                          <option value="" disabled>
                            Choose the correct item…
                          </option>
                          {CATALOG.filter((c) => c.id !== d.catalogId).map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

                {decision.kind === 'confirmed' && (
                  <ReviewedRow label={`Confirmed${d.proposedFlags.length > 0 ? (decision.wearConfirmed ? ' · scratched' : ' · not scratched') : ''}`} onUndo={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'pending' } })} />
                )}
                {decision.kind === 'corrected' && (
                  <ReviewedRow label={`Corrected to: ${catalogById(decision.toCatalogId).name}`} onUndo={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'pending' } })} />
                )}
                {decision.kind === 'removed' && <ReviewedRow label="Removed" onUndo={() => dispatch({ type: 'DECIDE', key: d.key, decision: { kind: 'pending' } })} />}
              </div>
            </Card>
          )
        })}
      </div>

      <Card tone="soft">
        <div className="space-y-2">
          <p className="text-sm font-medium">Anything we missed?</p>
          <div className="flex gap-2">
            <select
              value={addSelection}
              onChange={(e) => {
                setAddSelection(e.target.value)
                setAddError(null)
              }}
              className="min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-2 text-sm"
              aria-label="Item to add"
            >
              <option value="">Choose an item…</option>
              {addable.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button
              small
              variant="ghost"
              onClick={() => {
                if (!addSelection) {
                  setAddError('Choose an item first.')
                  return
                }
                dispatch({ type: 'ADD_ITEM', catalogId: addSelection })
                setAddSelection('')
              }}
            >
              Add
            </Button>
          </div>
          {addError && (
            <p className="text-xs text-[var(--band-med)]" role="alert">
              {addError}
            </p>
          )}
          {state.addedItems.length > 0 && (
            <ul className="space-y-1 text-sm text-[var(--muted)]">
              {state.addedItems.map((a) => (
                <li key={a.key}>+ {catalogById(a.catalogId).name} (added by you)</li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <p className="text-xs text-[var(--muted)]">
        {decided} of {DETECTED.length} reviewed
      </p>
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'scan' })}>
          Back
        </Button>
        <Button disabled={!allDecided} onClick={() => dispatch({ type: 'REVIEW_DONE' })}>
          Continue
        </Button>
      </div>
    </div>
  )
}

function ReviewedRow({ label, onUndo }: { label: string; onUndo: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-[var(--accent-soft)] px-3 py-2">
      <span className="text-sm font-medium text-[var(--accent)]">✓ {label}</span>
      <Button small variant="subtle" onClick={onUndo}>
        Undo
      </Button>
    </div>
  )
}

export function FollowUps({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const remaining = state.followUps.filter((q) => !(q.id in state.followUpAnswers))
  const q: (typeof remaining)[number] | undefined = remaining[0]
  const answeredCount = state.followUps.length - remaining.length

  useEffect(() => {
    if (!q) dispatch({ type: 'GO', step: 'results' })
  }, [q, dispatch])
  if (!q) return null

  const item = state.items.find((i) => i.key === q.itemKey)
  const entry = item ? catalogById(item.catalogId) : null
  const detected = detectedByKey(q.itemKey)

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        sub={`${answeredCount + 1} of ${state.followUps.length} — we only ask when the answer changes your results (max 5 per scan). "I don't know" is always fine; it just stays a visible unknown.`}
      >
        A couple of things we can't see
      </SectionTitle>
      <Card>
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <span aria-hidden="true">{entry?.icon}</span>
            <span>{entry?.name ?? detected?.modelLabel ?? 'Item'}</span>
          </div>
          <p className="text-base font-medium" style={{ textWrap: 'balance' }}>
            {q.text}
          </p>
          <OptionList name={q.text} options={q.options.map((o) => o.label)} value={null} onChange={(label) => dispatch({ type: 'ANSWER_FOLLOWUP', question: q, optionLabel: label })} />
        </div>
      </Card>
      <div className="flex justify-start">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'review' })}>
          Back to the list
        </Button>
      </div>
    </div>
  )
}
