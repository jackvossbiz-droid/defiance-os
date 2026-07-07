import { ShieldLogo, BookIcon, NewsIcon } from './Icons.jsx'

const TABS = [
  { id: 'score', label: 'Score', Icon: ShieldLogo },
  { id: 'learn', label: 'Learn', Icon: BookIcon },
  { id: 'news', label: 'News', Icon: NewsIcon },
]

export default function TabBar({ active, onChange }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-stone-warm/40 bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[480px] pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors ${
                isActive ? 'text-ink' : 'text-stone-warm hover:text-slate-warm'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium uppercase tracking-[0.12em]">
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
