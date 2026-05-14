import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIdeas } from '../hooks/useIdeas';
import { useIdeaStats } from '../hooks/useIdeas';
import StatusBadge from '../components/ideas/StatusBadge';
import Skeleton from '../components/ui/Skeleton';
import type { Idea } from '../types';

// Note: Draft ideas are excluded at the service layer (ideaService.list() → WHERE status != 'Draft')
// and will never appear in the admin review list, even if the filter is set to 'All'.
type StatusFilter = 'All' | Idea['status'];

const STATUS_FILTERS: StatusFilter[] = ['All', 'Submitted', 'Under Review', 'Accepted', 'Rejected'];

export default function ReviewView() {
  const { ideas, loading: ideasLoading } = useIdeas();
  const { stats, loading: statsLoading } = useIdeaStats();
  const [filter, setFilter] = useState<StatusFilter>('All');
  const navigate = useNavigate();

  const filtered = filter === 'All' ? ideas : ideas.filter((i) => i.status === filter);
  const loading = ideasLoading || statsLoading;

  function getCount(status: StatusFilter): number {
    if (status === 'All') return ideas.length;
    return stats?.[status as Idea['status']] ?? 0;
  }

  return (
    <div style={{ animation: 'enterFade 0.35s var(--spring-easing) both', opacity: 0 }}>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {/* Total */}
        <div
          className="rounded-xl p-4 border border-white/10"
          style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
        >
          <span className="text-xs font-semibold tracking-widest text-white/40 uppercase">Total</span>
          <div className="mt-2 text-3xl font-bold text-white">
            {statsLoading ? <span className="text-white/30">—</span> : ideas.length}
          </div>
        </div>

        {/* Per-status cards */}
        {(['Submitted', 'Under Review', 'Accepted', 'Rejected'] as Idea['status'][]).map((s) => (
          <div
            key={s}
            className="rounded-xl p-4 border border-white/10"
            style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
          >
            <StatusBadge status={s} />
            <div className="mt-2 text-3xl font-bold text-white">
              {statsLoading ? <span className="text-white/30">—</span> : (stats?.[s] ?? 0)}
            </div>
          </div>
        ))}
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {STATUS_FILTERS.map((s) => {
          const isActive = s === filter;
          const count = statsLoading ? null : getCount(s);
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
              style={{
                background: isActive ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${isActive ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)'}`,
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                transition: 'background 0.2s var(--spring-easing), border-color 0.2s ease',
                willChange: 'transform',
              }}
            >
              {s}
              <span
                className="inline-flex items-center justify-center rounded-full text-xs font-bold min-w-[1.1rem] h-[1.1rem] px-1"
                style={{
                  background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                }}
              >
                {statsLoading ? '…' : count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Idea list */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="p-8 rounded-xl border border-white/10 text-center"
          style={{ background: 'rgba(255,255,255,0.03)' }}
        >
          <p className="text-white/40 text-sm">No ideas with status "{filter}".</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((idea, i) => (
            <div
              key={idea.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/ideas/${idea.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/ideas/${idea.id}`)}
              className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-white/10 cursor-pointer hover:border-violet-400/40 hover:bg-white/10 transition-all duration-200"
              style={{
                background: 'var(--glass-bg)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                animation: `enterFade 0.3s var(--spring-easing) ${i * 0.04}s both`,
                willChange: 'transform',
              }}
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-white text-sm font-medium truncate">{idea.title}</span>
                {idea.submitterName && (
                  <span className="text-white/40 text-xs">{idea.submitterName}</span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-white/30 text-xs">{new Date(idea.submittedAt).toLocaleDateString()}</span>
                <StatusBadge status={idea.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
