import { useNavigate } from 'react-router-dom';
import type { Idea } from '../../types';
import StatusBadge from './StatusBadge';

interface Props {
  idea: Idea;
  index?: number;
}

export default function IdeaCard({ idea, index = 0 }: Props) {
  const navigate = useNavigate();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/ideas/${idea.id}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/ideas/${idea.id}`)}
      className="p-6 rounded-xl border border-white/10 cursor-pointer transition-all duration-200 hover:border-violet-400/50 hover:bg-white/10 flex flex-col"
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        animation: `enterFade 0.35s var(--spring-easing) ${index * 0.06}s both`,
        willChange: 'transform',
      }}
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <h3
          className="text-white line-clamp-2"
          style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.3 }}
        >
          {idea.title}
        </h3>
        <StatusBadge status={idea.status} />
      </div>

      {/* Description */}
      {idea.description && (
        <p
          style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-secondary)', marginTop: '0.5rem' }}
          className="line-clamp-3"
        >
          {idea.description}
        </p>
      )}

      {/* Spacer */}
      <div style={{ flex: 1, minHeight: '1.25rem' }} />

      {/* Bottom row: meta only */}
      <div className="flex items-center gap-2 text-white/40 text-xs flex-wrap">
          <span>{idea.category}</span>
          {idea.submittedAt && (
            <>
              <span>·</span>
              <span>{new Date(idea.submittedAt).toLocaleDateString()}</span>
            </>
          )}
          {idea.submitterName && (
            <>
              <span>·</span>
              <span>{idea.submitterName}</span>
            </>
          )}
      </div>
    </div>
  );
}
