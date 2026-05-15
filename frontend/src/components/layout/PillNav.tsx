import type React from 'react';

type ActiveView = 'home' | 'profile' | 'review';

interface PillNavProps {
  active: ActiveView;
  onChange: (view: ActiveView) => void;
  isAdmin: boolean;
}

const pills: { id: ActiveView; label: string; icon: React.ReactNode }[] = [
  {
    id: 'home',
    label: 'Dashboard',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: 'review',
    label: 'Review',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
];

export default function PillNav({ active, onChange, isAdmin }: PillNavProps) {
  const visible = pills.filter((p) => p.id !== 'review' || isAdmin);

  return (
    <nav
      aria-label="View navigation"
      className="flex md:flex-col flex-row gap-2 overflow-x-auto md:overflow-visible"
      style={{ animation: 'enterFade 0.3s var(--spring-easing) 0.1s both', opacity: 0 }}
    >
      {visible.map((pill) => {
        const isActive = pill.id === active;
        return (
          <button
            key={pill.id}
            onClick={() => onChange(pill.id)}
            aria-current={isActive ? 'page' : undefined}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0"
            style={{
              background: isActive ? 'var(--pill-active-bg)' : 'var(--pill-bg)',
              border: `1px solid ${isActive ? 'var(--pill-active-border)' : 'var(--pill-border)'}`,
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              color: isActive ? 'var(--pill-active-color)' : 'var(--pill-color)',
              boxShadow: isActive ? 'var(--pill-active-shadow)' : 'var(--pill-shadow)',
              transition: 'background 0.25s var(--spring-easing), border-color 0.25s var(--spring-easing), color 0.2s ease, box-shadow 0.25s ease',
              willChange: 'transform',
            }}
          >
            {pill.icon}
            {pill.label}
          </button>
        );
      })}
    </nav>
  );
}
