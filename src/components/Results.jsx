import { useEffect, useRef, useState } from 'react'
import { getTier } from '../data/questions.js'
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

function barColor(score) {
  if (score < CRITICAL_THRESHOLD) return 'bg-alert'
  if (score < WARN_THRESHOLD) return 'bg-warn'
  return 'bg-ink'
}

function CategoryBar({ category }) {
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
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-warm/40">
        <div
          className={`h-full rounded-full ${barColor(category.score)}`}
          style={{ width: `${Math.max(category.score, 2)}%` }}
        />
      </div>
    </div>
  )
}

function ProductCard({ category }) {
  const product = getProductForCategory(category.id)
  if (!product) return null
  return (
    <div className="flex items-start gap-4 rounded-card border border-stone-warm/60 bg-white/60 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-paper">
        <CategoryIcon categoryId={category.id} className="h-5 w-5 text-ink" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="text-sm font-semibold text-ink">{product.name}</h4>
          <span className="shrink-0 text-xs font-semibold text-slate-warm">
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
        className="w-full rounded-card bg-ink px-8 py-4 text-lg font-medium text-paper transition-opacity hover:opacity-85 active:opacity-70"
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
        className="w-full rounded-card border border-stone-warm/60 bg-white/80 px-5 py-3.5 text-base text-ink placeholder:text-stone-warm focus:border-ink focus:outline-none"
      />
      <button
        type="submit"
        className="w-full rounded-card bg-ink px-8 py-3.5 text-base font-medium text-paper transition-opacity hover:opacity-85"
      >
        Send my 90-day plan
      </button>
    </form>
  )
}

export default function Results({ scores, onRestart }) {
  const { categoryScores, total } = scores
  const displayed = useCountUp(total)
  const tier = getTier(total)
  const sorted = [...categoryScores].sort((a, b) => a.score - b.score)
  const weakestTwo = sorted.slice(0, 2)
  const [copied, setCopied] = useState(false)
  const [manualCopy, setManualCopy] = useState(false)

  // Score + tier only — no personal data.
  const summary = `My household Defiance Score: ${total}/1000 — Tier ${tier.tier} "${tier.name}". How ready is yours?`

  const share = async () => {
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
      <div className="text-center">
        <ShieldLogo className="mx-auto h-10 w-10 text-ink" />
        <p className="mt-6 text-sm font-medium uppercase tracking-widest text-stone-warm">
          Your Defiance Score
        </p>
        <p className="mt-2 text-6xl font-semibold tracking-tight text-ink tabular-nums">
          {displayed}
          <span className="text-3xl font-normal text-stone-warm"> / 1000</span>
        </p>
        <span className="mt-4 inline-block rounded-full border border-ink px-4 py-1.5 text-sm font-medium text-ink">
          Tier {tier.tier} · {tier.name}
        </span>
      </div>

      {/* Category bars, weakest first */}
      <div className="mt-12 flex flex-col gap-5">
        {sorted.map((category) => (
          <CategoryBar key={category.id} category={category} />
        ))}
      </div>

      {/* Weakest-category fixes */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold tracking-tight text-ink">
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
      </div>

      {/* CTAs */}
      <div className="mt-12 flex flex-col gap-3">
        <EmailCapture />
        <button
          onClick={share}
          className="w-full rounded-card border border-ink px-8 py-3.5 text-base font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          {copied ? 'Copied to clipboard' : 'Share my score'}
        </button>
        {manualCopy && (
          <div className="rounded-card border border-stone-warm/60 bg-white/60 p-4 text-left">
            <p className="text-xs font-medium uppercase tracking-widest text-stone-warm">
              Press and hold to copy
            </p>
            <p className="mt-2 select-all text-sm leading-relaxed text-ink">
              {summary}
            </p>
          </div>
        )}
        <button
          onClick={onRestart}
          className="mt-2 text-sm font-medium text-slate-warm transition-opacity hover:opacity-70"
        >
          Retake assessment
        </button>
      </div>
    </div>
  )
}
