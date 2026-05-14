import { useAuth } from '../hooks/useAuth';
import { useMyIdeas } from '../hooks/useIdeas';
import StatusBadge from '../components/ideas/StatusBadge';
import Skeleton from '../components/ui/Skeleton';
import { useNavigate } from 'react-router-dom';

export default function ProfileView() {
  const { currentUser } = useAuth();
  const { ideas, loading } = useMyIdeas();
  const navigate = useNavigate();

  return (
    <div style={{ animation: 'enterFade 0.35s var(--spring-easing) both', opacity: 0 }}>
      {/* Profile card */}
      <div
        className="p-6 rounded-2xl border border-white/10 mb-6"
        style={{
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          willChange: 'transform',
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{ background: 'rgba(139,92,246,0.35)', border: '1px solid rgba(139,92,246,0.4)' }}
          >
            {currentUser?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-white font-semibold text-lg leading-tight">{currentUser?.name}</p>
            <p className="text-white/50 text-sm">{currentUser?.email}</p>
            <p className="text-white/30 text-xs mt-0.5 capitalize">{currentUser?.role}</p>
          </div>
        </div>
      </div>

      {/* Ideas section */}
      <h2 className="text-white/70 text-sm font-semibold uppercase tracking-widest mb-3">Your Submissions</h2>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}
        </div>
      ) : ideas.length === 0 ? (
        <div
          className="p-8 rounded-xl border border-white/10 text-center"
          style={{ background: 'rgba(255,255,255,0.03)' }}
        >
          <p className="text-white/40 text-sm">You haven't submitted any ideas yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {ideas.map((idea, i) => (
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
                animation: `enterFade 0.3s var(--spring-easing) ${i * 0.05}s both`,
                willChange: 'transform',
              }}
            >
              <span className="text-white text-sm font-medium truncate">{idea.title}</span>
              <StatusBadge status={idea.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
