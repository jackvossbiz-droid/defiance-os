// Inline SVG icons, stroke-based, inherit currentColor.
const strokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function ShieldLogo({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M24 2 C37 2 44 5 44 12 C44 29 36 40 24 46 C12 40 4 29 4 12 C4 5 11 2 24 2 Z"
        fill="currentColor"
      />
      {/* ascending readiness bars */}
      <g fill="#F1EFE8">
        <rect x="14.5" y="24" width="4.5" height="9" rx="2.25" />
        <rect x="21.75" y="19" width="4.5" height="14" rx="2.25" />
        <rect x="29" y="14" width="4.5" height="19" rx="2.25" />
      </g>
    </svg>
  )
}

function FoodIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M7 3v7M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M7 10v11" />
        <path d="M16.5 3c-2 2.5-2.5 7-2.5 9h5c0-2-.5-6.5-2.5-9ZM16.5 12v9" />
      </g>
    </svg>
  )
}

function WaterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M12 3.5C15 8 18 11.5 18 15a6 6 0 0 1-12 0c0-3.5 3-7 6-11.5Z" />
        <path d="M9.5 15.5a2.5 2.5 0 0 0 2.5 2.5" />
      </g>
    </svg>
  )
}

function EnergyIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M13 2 5 13.5h5.5L11 22l8-11.5h-5.5L13 2Z" />
      </g>
    </svg>
  )
}

function CommsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M12 18v3M12 18a6 6 0 0 0 6-6v-1M12 18a6 6 0 0 1-6-6v-1" />
        <rect x="9.5" y="3" width="5" height="10" rx="2.5" />
      </g>
    </svg>
  )
}

function FinanceIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <rect x="3" y="6.5" width="18" height="11" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6.5 9.75h.01M17.5 14.25h.01" />
      </g>
    </svg>
  )
}

function SecurityIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <rect x="5" y="10.5" width="14" height="10" rx="2" />
        <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5M12 14.5v2.5" />
      </g>
    </svg>
  )
}

function MobilityIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M4 16.5 5.5 11a2 2 0 0 1 1.9-1.5h9.2A2 2 0 0 1 18.5 11l1.5 5.5" />
        <path d="M3.5 16.5h17v3h-2.5M3.5 19.5h2.5M9 19.5h6" />
        <circle cx="7.25" cy="19" r="1.4" />
        <circle cx="16.75" cy="19" r="1.4" />
      </g>
    </svg>
  )
}

function SkillsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r="0.5" />
      </g>
    </svg>
  )
}

export function BookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M12 6.5C10 4.8 7.3 4.2 4 4.5v13.8c3.3-.3 6 .3 8 2 2-1.7 4.7-2.3 8-2V4.5c-3.3-.3-6 .3-8 2Z" />
        <path d="M12 6.5v13.8" />
      </g>
    </svg>
  )
}

export function NewsIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <g {...strokeProps}>
        <path d="M4.5 5h12v14a2 2 0 0 0 2-2V8h1.5v9a3.5 3.5 0 0 1-3.5 3.5H7A2.5 2.5 0 0 1 4.5 18V5Z" />
        <path d="M7.5 8.5h6M7.5 12h6M7.5 15.5h4" />
      </g>
    </svg>
  )
}

export function CheckIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...props} aria-hidden="true">
      <path
        d="M5 12.5 10 17.5 19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export const CATEGORY_ICONS = {
  food: FoodIcon,
  water: WaterIcon,
  energy: EnergyIcon,
  comms: CommsIcon,
  finance: FinanceIcon,
  security: SecurityIcon,
  mobility: MobilityIcon,
  skills: SkillsIcon,
}

export function CategoryIcon({ categoryId, className }) {
  const Icon = CATEGORY_ICONS[categoryId]
  return Icon ? <Icon className={className} /> : null
}
