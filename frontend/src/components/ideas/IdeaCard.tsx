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
      className="p-4 rounded-xl border border-white/10 cursor-pointer transition-all duration-200 hover:border-violet-400/50 hover:bg-white/10"
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        animation: `enterFade 0.35s var(--spring-easing) ${index * 0.06}s both`,
        willChange: 'transform',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-white font-medium line-clamp-2">{idea.title}</h3>
        <StatusBadge status={idea.status} />
      </div>
      <div className="flex items-center gap-3 mt-2 text-white/40 text-xs">
        <span>{idea.category}</span>
        <span>·</span>
        <span>{new Date(idea.submittedAt).toLocaleDateString()}</span>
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
