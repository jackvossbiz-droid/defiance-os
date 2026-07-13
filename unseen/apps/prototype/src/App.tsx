import { STEP_LABELS, STEP_ORDER, useAppState } from './state'
import { DemoBanner } from './ui'
import { Profile, Questionnaire, Welcome } from './screens/onboarding'
import { FollowUps, Review, ScanSim } from './screens/scan'
import { Plan, Progress, Results } from './screens/insights'

export default function App() {
  const [state, dispatch] = useAppState()
  const stepIndex = STEP_ORDER.indexOf(state.step)

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-4 px-4 pb-10 pt-4">
      <header className="flex items-center justify-between">
        <span className="wordmark text-sm">UNSEEN</span>
        <span className="text-xs text-[var(--muted)]">{STEP_LABELS[state.step]}</span>
      </header>

      <DemoBanner />

      <nav aria-label="Progress" className="flex items-center gap-1">
        {STEP_ORDER.map((s, i) => (
          <span
            key={s}
            aria-hidden="true"
            className={`h-1 flex-1 rounded-full ${i <= stepIndex ? 'bg-[var(--accent)]' : 'bg-[var(--surface-2)]'}`}
            title={STEP_LABELS[s]}
          />
        ))}
      </nav>

      <main className="flex-1">
        {state.step === 'welcome' && <Welcome dispatch={dispatch} />}
        {state.step === 'profile' && <Profile state={state} dispatch={dispatch} />}
        {state.step === 'questionnaire' && <Questionnaire state={state} dispatch={dispatch} />}
        {state.step === 'scan' && <ScanSim state={state} dispatch={dispatch} />}
        {state.step === 'review' && <Review state={state} dispatch={dispatch} />}
        {state.step === 'followups' && <FollowUps state={state} dispatch={dispatch} />}
        {state.step === 'results' && <Results state={state} dispatch={dispatch} />}
        {state.step === 'plan' && <Plan state={state} dispatch={dispatch} />}
        {state.step === 'progress' && <Progress state={state} dispatch={dispatch} />}
      </main>

      <footer className="pt-2 text-center text-[11px] leading-relaxed text-[var(--muted)]">
        UNSEEN prototype · mocked demo data · docs in <span className="num">/docs</span> govern what ships
      </footer>
    </div>
  )
}
