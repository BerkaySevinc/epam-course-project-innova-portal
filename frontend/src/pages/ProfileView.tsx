import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useMyIdeas } from '../hooks/useIdeas';
import IdeaCard from '../components/ideas/IdeaCard';
import StatusBadge from '../components/ideas/StatusBadge';
import Skeleton from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api';

export default function ProfileView() {
  const { currentUser } = useAuth();
  const { ideas, loading, refetch } = useMyIdeas();
  const navigate = useNavigate();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleDeleteDraft(e: React.MouseEvent, ideaId: number) {
    e.stopPropagation();
    if (!confirm('Delete this draft permanently?')) return;
    setDeletingId(ideaId);
    try {
      await api.deleteDraft(ideaId);
      refetch();
    } catch {
      alert('Failed to delete draft.');
    } finally {
      setDeletingId(null);
    }
  }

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
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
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
          {ideas.map((idea, i) => {
            if (idea.status === 'Draft') {
              return (
                <div
                  key={idea.id}
                  className="p-6 rounded-xl border border-white/10 flex flex-col"
                  style={{
                    background: 'var(--glass-bg)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                    animation: `enterFade 0.3s var(--spring-easing) ${i * 0.05}s both`,
                    willChange: 'transform',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className="text-white line-clamp-2"
                      style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.3 }}
                    >
                      {idea.title || <em className="text-white/30 font-normal">Untitled draft</em>}
                    </h3>
                    <div className="flex items-center gap-2 flex-shrink-0">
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
                      <StatusBadge status={idea.status} />
                    </div>
                  </div>
                  {idea.description && (
                    <p
                      className="line-clamp-3"
                      style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--text-secondary)', marginTop: '0.5rem' }}
                    >
                      {idea.description}
                    </p>
                  )}
                  <div style={{ flex: 1, minHeight: '1rem' }} />
                  <div className="flex items-center gap-2 mt-3">
                    <Button
                      variant="secondary"
                      className="text-xs py-1 px-3"
                      onClick={() => navigate(`/ideas/${idea.id}/edit`)}
                    >
                      Resume
                    </Button>
                    <Button
                      variant="danger"
                      className="text-xs py-1 px-3"
                      disabled={deletingId === idea.id}
                      onClick={(e) => handleDeleteDraft(e, idea.id)}
                    >
                      {deletingId === idea.id ? '…' : 'Delete'}
                    </Button>
                  </div>
                </div>
              );
            }
            return <IdeaCard key={idea.id} idea={idea} index={i} showVote={false} />;
          })}
        </div>
      )}
    </div>
  );
}
