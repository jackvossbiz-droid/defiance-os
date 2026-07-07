import { ShieldLogo } from './Icons.jsx'

export default function Landing({ onStart }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <ShieldLogo className="h-16 w-16 text-ink" />

      <h1 className="mt-10 text-4xl font-semibold tracking-tight text-ink text-balance">
        How ready is your household?
      </h1>

      <p className="mt-5 max-w-xs text-lg leading-relaxed text-slate-warm text-balance">
        Answer 24 questions across 8 categories. Get your Defiance Score out of
        1,000 — free.
      </p>

      <button
        onClick={onStart}
        className="mt-10 w-full max-w-xs rounded-card bg-ink px-8 py-4 text-lg font-medium text-paper transition-opacity hover:opacity-85 active:opacity-70"
      >
        Get my free score
      </button>

      <p className="mt-4 text-sm text-stone-warm">
        No account needed · 5 minutes · Nothing stored without consent
      </p>
    </div>
  )
}
