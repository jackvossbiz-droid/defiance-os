/** Welcome, household profile, and the habits questionnaire (≤12 questions, all skippable). */
import { useState } from 'react'
import type { Action, AppState } from '../state'
import { QUESTIONNAIRE } from '../data/scenario'
import { Button, Card, Disclaimer, OptionList, SectionTitle } from '../ui'

export function Welcome({ dispatch }: { dispatch: (a: Action) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-3 pt-6 text-center">
        <p className="wordmark text-2xl text-[var(--ink)]">UNSEEN</p>
        <p className="text-sm uppercase tracking-widest text-[var(--muted)]">Know what you're living with</p>
      </div>
      <Card>
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold" style={{ textWrap: 'balance' }}>
            Point your camera at your kitchen. Get the smartest next three changes.
          </h1>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            You photograph what you actually own; AI identifies the products and probable materials; UNSEEN ranks the most meaningful,
            affordable changes — with the evidence and its limits shown for every single one.
          </p>
          <ul className="space-y-1.5 text-sm text-[var(--ink)]">
            <li>1 · Answer a few questions about your habits</li>
            <li>2 · Photograph your kitchen — 8 guided shots</li>
            <li>3 · Confirm what the AI found — you have the final say</li>
            <li>4 · Get a plan sized to your budget</li>
          </ul>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            In this demo, photos never leave your browser and the AI identification is a scripted stand-in for the real vision backend.
          </p>
        </div>
      </Card>
      <Button onClick={() => dispatch({ type: 'GO', step: 'profile' })}>Try the demo kitchen (~3 min)</Button>
      <Disclaimer />
    </div>
  )
}

const US_STATES = ['Prefer not to say', 'California', 'Colorado', 'Florida', 'Illinois', 'New York', 'Texas', 'Virginia', 'Washington', 'Other']

export function Profile({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub="Private by design: we ask for the minimum, everything is correctable, and nothing in this demo leaves your browser.">
        Your household
      </SectionTitle>
      <Card>
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">State (optional)</span>
            <span className="block text-xs text-[var(--muted)]">Used later for water-related context. Never your street address.</span>
            <select
              value={state.profile.usState}
              onChange={(e) => dispatch({ type: 'SET_PROFILE', field: 'usState', value: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-sm"
            >
              <option value="">Choose…</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <div className="rounded-xl bg-[var(--surface-2)] p-3 text-xs leading-relaxed text-[var(--muted)]">
            In the real product this step creates a private household profile with deletion and export built in. The demo stores nothing.
          </div>
        </div>
      </Card>
      <div className="flex justify-between">
        <Button variant="ghost" onClick={() => dispatch({ type: 'GO', step: 'welcome' })}>
          Back
        </Button>
        <Button onClick={() => dispatch({ type: 'GO', step: 'questionnaire' })}>Continue</Button>
      </div>
    </div>
  )
}

export function Questionnaire({ state, dispatch }: { state: AppState; dispatch: (a: Action) => void }) {
  const [index, setIndex] = useState(0)
  const q = QUESTIONNAIRE[index]
  const total = QUESTIONNAIRE.length
  const value = state.answers[q.id] ?? null

  const advance = () => {
    if (index + 1 < total) setIndex(index + 1)
    else dispatch({ type: 'GO', step: 'scan' })
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle sub={`Question ${index + 1} of ${total} — every question is skippable. Skipped answers are treated as unknowns, never guessed.`}>
        A few quick habits
      </SectionTitle>
      <Card>
        <div className="space-y-4">
          <p className="text-base font-medium" style={{ textWrap: 'balance' }}>
            {q.text}
          </p>
          <OptionList
            name={q.text}
            options={q.options}
            value={value}
            onChange={(v) => {
              dispatch({ type: 'ANSWER', questionId: q.id, value: v })
            }}
          />
          <p className="text-xs leading-relaxed text-[var(--muted)]">Why we ask: {q.feeds}</p>
        </div>
      </Card>
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => (index > 0 ? setIndex(index - 1) : dispatch({ type: 'GO', step: 'profile' }))}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button
            variant="subtle"
            onClick={() => {
              dispatch({ type: 'ANSWER', questionId: q.id, value: null })
              advance()
            }}
          >
            Skip
          </Button>
          <Button disabled={value === null} onClick={advance}>
            {index + 1 < total ? 'Next' : 'Start the scan'}
          </Button>
        </div>
      </div>
    </div>
  )
}
