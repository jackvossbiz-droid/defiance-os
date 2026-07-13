/** Shared UI kit for the prototype. State is always encoded in form + label, never color alone. */
import type { ReactNode } from 'react'
import type { Band, DataClass } from './types'
import { displayScore } from './lib/scoring'

export function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  small = false,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'subtle'
  disabled?: boolean
  small?: boolean
}) {
  const base = `inline-flex items-center justify-center rounded-full font-medium transition-colors ${small ? 'px-3 py-1.5 text-sm' : 'px-5 py-2.5'}`
  const look =
    variant === 'primary'
      ? 'bg-[var(--accent)] text-[var(--on-accent)] hover:opacity-90'
      : variant === 'ghost'
        ? 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-2)]'
        : 'bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--line)]'
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${look} disabled:cursor-not-allowed disabled:opacity-40`}>
      {children}
    </button>
  )
}

export function Card({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'soft' }) {
  return (
    <div className={`rounded-2xl border border-[var(--line)] ${tone === 'soft' ? 'bg-[var(--surface-2)]' : 'bg-[var(--surface)]'} p-4`}>
      {children}
    </div>
  )
}

const BAND_META: Record<Band, { label: string; icon: string; fg: string; bg: string }> = {
  high: { label: 'High confidence', icon: '●', fg: 'var(--band-high)', bg: 'var(--band-high-soft)' },
  medium: { label: 'Medium confidence', icon: '◐', fg: 'var(--band-med)', bg: 'var(--band-med-soft)' },
  low: { label: 'Low confidence', icon: '○', fg: 'var(--band-low)', bg: 'var(--band-low-soft)' },
  requires_testing: { label: 'Requires testing', icon: '◇', fg: 'var(--band-rt)', bg: 'var(--band-rt-soft)' },
}

export function BandChip({ band }: { band: Band }) {
  const m = BAND_META[band]
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium" style={{ color: m.fg, background: m.bg }}>
      <span aria-hidden="true">{m.icon}</span>
      {m.label}
    </span>
  )
}

const CLASS_META: Record<DataClass, { label: string; hint: string }> = {
  evidence: { label: 'Evidence', hint: 'Backed by a published Evidence Ledger row (mocked in this demo)' },
  assumption: { label: 'Assumption', hint: 'Self-reported or visually inferred — tap to correct' },
  estimate: { label: 'Estimate', hint: 'Computed by the scoring engine from the inputs shown' },
  confirmed_lab_result: { label: 'Lab-confirmed', hint: 'Verified by laboratory testing' },
}

export function DataClassChip({ cls }: { cls: DataClass }) {
  const m = CLASS_META[cls]
  return (
    <span
      title={m.hint}
      className="inline-flex items-center rounded-md border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-[var(--muted)]"
    >
      {m.label}
    </span>
  )
}

/** Thin magnitude meter for IRE / HPS — single teal hue, value also shown as a number. */
export function Meter({ value, max = 100, label }: { value: number; max?: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div role="meter" aria-valuenow={displayScore(value)} aria-valuemin={0} aria-valuemax={max} aria-label={label} className="h-1.5 w-full rounded-full bg-[var(--surface-2)]">
      <div className="h-1.5 rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
    </div>
  )
}

/** The canonical disclaimer — verbatim per docs/EXPOSURE-SCORING-SYSTEM.md §10.2. Shown with every score surface. */
export function Disclaimer() {
  return (
    <p className="text-xs leading-relaxed text-[var(--muted)]">
      UNSEEN estimates potential exposure relevance from visible products, materials, usage patterns, and published evidence. It does not measure
      contamination, does not detect microscopic particles, and is not medical advice.
    </p>
  )
}

export function DemoBanner() {
  return (
    <div className="rounded-lg bg-[var(--band-med-soft)] px-3 py-2 text-xs leading-snug text-[var(--band-med)]" role="note">
      <strong>Clickable prototype.</strong> Every identification, material, evidence value, and price here is mocked or an illustrative placeholder —
      not a real assessment.
    </div>
  )
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="space-y-1">
      <h2 className="text-xl font-semibold" style={{ textWrap: 'balance' }}>
        {children}
      </h2>
      {sub ? <p className="text-sm leading-relaxed text-[var(--muted)]">{sub}</p> : null}
    </header>
  )
}

/** Single-select option list (radio semantics, fully keyboard operable). */
export function OptionList({
  options,
  value,
  onChange,
  name,
}: {
  options: string[]
  value: string | null
  onChange: (v: string) => void
  name: string
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-col gap-2">
      {options.map((opt) => {
        const selected = value === opt
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt)}
            className={`rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
              selected
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--ink)]'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-2)]'
            }`}
          >
            {opt}
          </button>
        )
      })}
    </div>
  )
}
