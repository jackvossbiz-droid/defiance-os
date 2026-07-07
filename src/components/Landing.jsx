import { CATEGORIES } from '../data/questions.js'
import { ShieldLogo, CategoryIcon } from './Icons.jsx'

const SHORT_NAMES = {
  food: 'Food',
  water: 'Water',
  energy: 'Energy',
  comms: 'Comms',
  finance: 'Finance',
  security: 'Security',
  mobility: 'Mobility',
  skills: 'Skills',
}

export default function Landing({ onStart }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 py-14 text-center">
      <ShieldLogo className="h-16 w-16 text-ink drop-shadow-sm motion-safe:animate-scale-in" />

      <p
        className="mt-8 text-xs font-medium uppercase tracking-[0.22em] text-stone-warm motion-safe:animate-fade-up"
        style={{ animationDelay: '100ms' }}
      >
        DefianceOS
      </p>

      <h1
        className="mt-3 text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink text-balance motion-safe:animate-fade-up"
        style={{ animationDelay: '160ms' }}
      >
        How ready is your household?
      </h1>

      <p
        className="mt-5 max-w-xs text-lg leading-relaxed text-slate-warm text-balance motion-safe:animate-fade-up"
        style={{ animationDelay: '220ms' }}
      >
        Answer 24 questions across 8 categories. Get your Defiance Score out of
        1,000 — free.
      </p>

      <div
        className="mt-9 w-full max-w-xs motion-safe:animate-fade-up"
        style={{ animationDelay: '280ms' }}
      >
        <button
          onClick={onStart}
          className="w-full rounded-card bg-ink px-8 py-4 text-lg font-medium text-paper shadow-lg shadow-ink/15 transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.98]"
        >
          Get my free score
        </button>
        <p className="mt-4 text-[13px] text-stone-warm">
          No account needed · 5 minutes · Nothing stored without consent
        </p>
      </div>

      <div
        className="mt-14 grid w-full max-w-xs grid-cols-4 gap-2 motion-safe:animate-fade-up"
        style={{ animationDelay: '380ms' }}
      >
        {CATEGORIES.map((category) => (
          <div
            key={category.id}
            className="flex flex-col items-center gap-1.5 rounded-card border border-stone-warm/40 bg-white/50 py-3"
          >
            <CategoryIcon
              categoryId={category.id}
              className="h-4 w-4 text-slate-warm"
            />
            <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-slate-warm">
              {SHORT_NAMES[category.id]}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
