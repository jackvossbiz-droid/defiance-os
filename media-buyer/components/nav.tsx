'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/queue', label: 'Queue' },
  { href: '/rules', label: 'Rules' },
  { href: '/digests', label: 'Digests' },
  { href: '/settings', label: 'Settings' },
];

export function Nav({ pendingCount }: { pendingCount: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5 px-2">
      {LINKS.map(({ href, label }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
              active
                ? 'bg-surface-overlay font-medium text-ink'
                : 'text-ink-muted hover:bg-surface-overlay/60 hover:text-ink'
            }`}
          >
            {label}
            {href === '/queue' && pendingCount > 0 && (
              <span className="tnum rounded-full bg-accent/15 px-1.5 py-px text-2xs font-semibold text-accent">
                {pendingCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
