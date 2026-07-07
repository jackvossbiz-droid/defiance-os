import { NEWS_ITEMS, BRIEFING_UPDATED } from '../data/news.js'
import { CATEGORIES } from '../data/questions.js'
import { CategoryIcon, ShieldLogo } from './Icons.jsx'

function tagName(tag) {
  return CATEGORIES.find((c) => c.id === tag)?.name ?? 'General'
}

function TagIcon({ tag, className }) {
  return tag === 'general' ? (
    <ShieldLogo className={className} />
  ) : (
    <CategoryIcon categoryId={tag} className={className} />
  )
}

export default function News() {
  return (
    <div className="px-6 py-10 motion-safe:animate-fade-up">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-stone-warm">
        The Briefing
      </p>
      <h2 className="mt-2 text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
        What&rsquo;s happening now
      </h2>
      <p className="mt-2 text-sm text-slate-warm">
        Curated readiness news · Updated {BRIEFING_UPDATED}
      </p>

      <div className="mt-6 flex flex-col gap-3">
        {NEWS_ITEMS.map((item) => (
          <article
            key={item.id}
            className="rounded-card border border-stone-warm/50 bg-white/60 p-5"
          >
            <div className="flex items-center gap-2">
              <TagIcon tag={item.tag} className="h-3.5 w-3.5 text-slate-warm" />
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-warm">
                {tagName(item.tag)}
              </span>
              <span className="ml-auto text-xs text-stone-warm">
                {item.date}
              </span>
            </div>
            <h3 className="mt-2.5 font-semibold leading-snug tracking-[-0.01em] text-ink text-balance">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-warm">
              {item.summary}
            </p>
            <p className="mt-3 border-l-2 border-stone-warm/60 pl-3 text-sm leading-relaxed text-ink">
              <span className="font-semibold">Why it matters: </span>
              {item.why}
            </p>
            <div className="mt-3.5 flex items-center justify-between gap-4">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 whitespace-nowrap rounded-full border border-ink px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Read at source
              </a>
              <span className="min-w-0 text-right text-xs leading-snug text-stone-warm">
                {item.source}
              </span>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-8 text-center text-xs leading-relaxed text-stone-warm">
        Hand-picked stories with a readiness angle. Sources are linked —
        headlines belong to their publishers.
      </p>
    </div>
  )
}
