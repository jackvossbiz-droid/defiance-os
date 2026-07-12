import { useEffect, useRef, useState } from 'react'
import { getTier, TIERS } from '../data/questions.js'
import { getProductForCategory } from '../data/products.js'
import { CategoryIcon, ShieldLogo } from './Icons.jsx'

// Bars under this score render in alert red; below the amber line, amber.
const CRITICAL_THRESHOLD = 35
const WARN_THRESHOLD = 60

function useCountUp(target, durationMs = 1400) {
  const [value, setValue] = useState(0)
  const frame = useRef()
  useEffect(() => {
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min((now - start) / durationMs, 1)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      setValue(Math.round(eased * target))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [target, durationMs])
  return value
}

// Flips true one frame after mount so widths transition from zero.
function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return mounted
}

function barColor(score) {
  if (score < CRITICAL_THRESHOLD) return 'bg-alert'
  if (score < WARN_THRESHOLD) return 'bg-warn'
  return 'bg-ink'
}

function SectionLabel({ children }) {
  return (
    <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-warm">
      {children}
    </p>
  )
}

function TierLadder({ tier }) {
  return (
    <div className="mx-auto mt-5 w-full max-w-[260px]">
      <div className="flex gap-1.5" aria-hidden="true">
        {TIERS.map((t) => (
          <div
            key={t.tier}
            className={`h-1.5 flex-1 rounded-full ${
              t.tier <= tier.tier ? 'bg-ink' : 'bg-stone-warm/35'
            }`}
          />
        ))}
      </div>
      <span className="mt-3 inline-block rounded-full border border-ink px-4 py-1.5 text-sm font-medium text-ink">
        Tier {tier.tier} · {tier.name}
      </span>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-warm text-balance">
        {tier.description}
      </p>
    </div>
  )
}

function CategoryBar({ category, index, mounted }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium text-ink">
          <CategoryIcon
            categoryId={category.id}
            className="h-4 w-4 text-slate-warm"
          />
          {category.name}
        </span>
        <span
          className={`font-semibold tabular-nums ${
            category.score < CRITICAL_THRESHOLD ? 'text-alert' : 'text-ink'
          }`}
        >
          {category.score}
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-warm/35">
        <div
          className={`h-full rounded-full ${barColor(category.score)}`}
          style={{
            width: mounted ? `${Math.max(category.score, 2)}%` : '0%',
            transition: `width 700ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 70}ms`,
          }}
        />
      </div>
    </div>
  )
}

function ProductCard({ category }) {
  const product = getProductForCategory(category.id)
  if (!product) return null
  return (
    <div className="flex items-start gap-4 rounded-card border border-stone-warm/50 bg-white/60 p-4 transition-colors hover:border-slate-warm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-paper">
        <CategoryIcon categoryId={category.id} className="h-5 w-5 text-ink" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-sm font-semibold text-ink">{product.name}</h4>
          <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-warm">
            {product.gain}
          </span>
        </div>
        <p className="mt-1 text-sm leading-snug text-slate-warm">
          {product.benefit}
        </p>
        <a
          href={product.href}
          className="mt-2.5 inline-block rounded-full border border-ink px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          View
        </a>
      </div>
    </div>
  )
}

function EmailCapture() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!email.includes('@')) return
    // ─────────────────────────────────────────────────────────────
    // EMAIL SERVICE INTEGRATION POINT
    // Replace this console.log with a POST to your email provider
    // (ConvertKit, Mailchimp, Buttondown, a serverless function, …).
    // e.g. fetch('https://your-endpoint/subscribe', {
    //        method: 'POST', body: JSON.stringify({ email }) })
    // ─────────────────────────────────────────────────────────────
    console.log('90-day plan requested for:', email)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="rounded-card bg-ink px-6 py-4 text-center">
        <p className="font-medium text-paper">Your plan is on the way</p>
        <p className="mt-1 text-sm text-stone-warm">Check {email} shortly.</p>
      </div>
    )
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-card bg-ink px-8 py-4 text-lg font-medium text-paper shadow-lg shadow-ink/15 transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.98]"
      >
        Get my 90-day plan
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5">
      <input
        type="email"
        required
        autoFocus
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="w-full rounded-card border border-stone-warm/50 bg-white/80 px-5 py-3.5 text-base text-ink placeholder:text-stone-warm focus:border-ink focus:outline-none"
      />
      <button
        type="submit"
        className="w-full rounded-card bg-ink px-8 py-3.5 text-base font-medium text-paper transition-[background-color] duration-150 hover:bg-ink-soft"
      >
        Send my 90-day plan
      </button>
    </form>
  )
}

export default function Results({ scores, onRestart }) {
  const { categoryScores, total } = scores
  const displayed = useCountUp(total)
  const mounted = useMounted()
  const tier = getTier(total)
  const sorted = [...categoryScores].sort((a, b) => a.score - b.score)
  const weakestTwo = sorted.slice(0, 2)
  const [copied, setCopied] = useState(false)
  const [manualCopy, setManualCopy] = useState(false)
  const [showAllGear, setShowAllGear] = useState(false)

  // Share carries the score, tier, and a results link — no personal data.
  // The link encodes the 8 category scores as 3-digit groups (?r=...), which
  // App.jsx decodes so recipients land straight on this screen.
  const shareBase = window.location.protocol.startsWith('http')
    ? `${window.location.origin}${window.location.pathname}`
    : 'https://defianceos.com/'
  const shareUrl = `${shareBase}?r=${categoryScores
    .map((c) => String(c.score).padStart(3, '0'))
    .join('')}`
  const summary = `My household Defiance Score: ${total}/1000 — Tier ${tier.tier} "${tier.name}". How ready is yours? ${shareUrl}`

  const share = async () => {
    // Prefer the native share sheet on phones.
    if (navigator.share) {
      try {
        await navigator.share({ text: summary })
        return
      } catch (err) {
        if (err.name === 'AbortError') return // user closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can be blocked (e.g. sandboxed iframes) —
      // fall back to showing the text so it can be copied by hand.
      setManualCopy(true)
    }
  }

  return (
    <div className="min-h-dvh px-6 py-12">
      {/* Score */}
      <div className="text-center motion-safe:animate-fade-up">
        <ShieldLogo className="mx-auto h-10 w-10 text-ink" />
        <p className="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-stone-warm">
          Your Defiance Score
        </p>
        <p className="mt-2 text-[4.25rem] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
          {displayed}
          <span className="text-3xl font-normal tracking-normal text-stone-warm">
            {' '}
            / 1000
          </span>
        </p>
        <TierLadder tier={tier} />
      </div>

      {/* Category bars, weakest first */}
      <div
        className="mt-14 motion-safe:animate-fade-up"
        style={{ animationDelay: '150ms' }}
      >
        <SectionLabel>Category breakdown</SectionLabel>
        <div className="mt-4 flex flex-col gap-5">
          {sorted.map((category, i) => (
            <CategoryBar
              key={category.id}
              category={category}
              index={i}
              mounted={mounted}
            />
          ))}
        </div>
      </div>

      {/* Weakest-category fixes */}
      <div
        className="mt-14 motion-safe:animate-fade-up"
        style={{ animationDelay: '300ms' }}
      >
        <SectionLabel>Where to start</SectionLabel>
        <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em] text-ink">
          Fix your weakest category first
        </h3>
        <p className="mt-1 text-sm text-slate-warm">
          Your fastest score gains are in {weakestTwo[0].name} and{' '}
          {weakestTwo[1].name}.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          {weakestTwo.map((category) => (
            <ProductCard key={category.id} category={category} />
          ))}
        </div>

        {/* Remaining recommendations, collapsed by default */}
        {showAllGear ? (
          <div className="mt-3 flex flex-col gap-2">
            {sorted.slice(2).map((category) => {
              const product = getProductForCategory(category.id)
              if (!product) return null
              return (
                <div
                  key={category.id}
                  className="flex items-center gap-3 rounded-card border border-stone-warm/50 bg-white/60 px-4 py-3"
                >
                  <CategoryIcon
                    categoryId={category.id}
                    className="h-4 w-4 shrink-0 text-slate-warm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-warm">{product.gain}</p>
                  </div>
                  <a
                    href={product.href}
                    className="shrink-0 rounded-full border border-ink px-3.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    View
                  </a>
                </div>
              )
            })}
          </div>
        ) : (
          <button
            onClick={() => setShowAllGear(true)}
            className="mt-3 w-full rounded-card border border-stone-warm/60 px-5 py-3 text-sm font-medium text-slate-warm transition-colors hover:border-slate-warm hover:text-ink"
          >
            Show all 8 recommendations
          </button>
        )}

        <p className="mt-4 text-xs leading-relaxed text-stone-warm">
          Product links may earn DefianceOS a commission, at no extra cost to
          you.
        </p>
      </div>

      {/* CTAs */}
      <div
        className="mt-14 flex flex-col gap-3 motion-safe:animate-fade-up"
        style={{ animationDelay: '450ms' }}
      >
        <EmailCapture />
        <button
          onClick={share}
          className="w-full rounded-card border border-ink px-8 py-3.5 text-base font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          {copied ? 'Copied to clipboard' : 'Share my score'}
        </button>
        {manualCopy && (
          <div className="rounded-card border border-stone-warm/50 bg-white/60 p-4 text-left">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-stone-warm">
              Press and hold to copy
            </p>
            <p className="mt-2 select-all text-sm leading-relaxed text-ink">
              {summary}
            </p>
          </div>
        )}
        <button
          onClick={onRestart}
          className="mt-2 self-center rounded-md text-sm font-medium text-slate-warm transition-opacity hover:opacity-70"
        >
          Retake assessment
        </button>
      </div>
    </div>
  )
}
