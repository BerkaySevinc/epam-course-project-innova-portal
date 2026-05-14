import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Idea } from '../../types';
import StatusBadge from './StatusBadge';
import VoteWidget from './VoteWidget';
import VoteToast from './VoteToast';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  idea: Idea;
  index?: number;
  showVote?: boolean;
}

export default function IdeaCard({ idea, index = 0, showVote = true }: Props) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [showToast, setShowToast] = useState(false);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/ideas/${idea.id}`)}
        onKeyDown={(e) => e.key === 'Enter' && navigate(`/ideas/${idea.id}`)}
        className="p-6 rounded-xl border border-white/10 cursor-pointer transition-all duration-200 hover:border-violet-400/50 hover:bg-white/10 flex flex-row gap-5 items-start"
        style={{
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          animation: `enterFade 0.35s var(--spring-easing) ${index * 0.06}s both`,
          willChange: 'transform',
        }}
      >
        {/* Vote widget — left column */}
        {showVote && (
          <VoteWidget
            ideaId={idea.id}
            voteScore={idea.voteScore}
            userVote={idea.userVote}
            isAuthenticated={!!currentUser}
            onToastRequest={() => setShowToast(true)}
          />
        )}

        {/* Card content — right column */}
        <div className="flex flex-col flex-1 min-w-0">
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

          {/* Bottom row: meta */}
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
            {idea.isOwn && (
              <span
                style={{
                  background: 'rgba(139,92,246,0.15)',
                  border: '1px solid rgba(139,92,246,0.35)',
                  color: '#a78bfa',
                  borderRadius: '0.375rem',
                  padding: '0.05rem 0.45rem',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  animation: 'enterFade 0.3s var(--spring-easing) both',
                  willChange: 'transform',
                  display: 'inline-block',
                }}
              >
                You
              </span>
            )}
          </div>
        </div>
      </div>

      {showToast && <VoteToast onDismiss={() => setShowToast(false)} />}
    </>
  );
}
