import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AmbientBackground from '../components/layout/AmbientBackground';
import NavBar from '../components/layout/NavBar';
import GlassCard from '../components/ui/GlassCard';
import StatusBadge from '../components/ideas/StatusBadge';
import EvaluationPanel from '../components/ideas/EvaluationPanel';
import VoteWidget from '../components/ideas/VoteWidget';
import VoteToast from '../components/ideas/VoteToast';
import Skeleton from '../components/ui/Skeleton';
import { useIdea } from '../hooks/useIdeas';
import { useAuth } from '../hooks/useAuth';
import * as api from '../services/api';
import type { Idea } from '../types';

export default function IdeaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { idea, loading, error, refetch } = useIdea(Number(id));
  const { currentUser } = useAuth();
  const [showToast, setShowToast] = useState(false);

  async function handleStatusChange(status: Idea['status'], comment?: string) {
    await api.updateIdeaStatus(Number(id), status, comment);
    refetch();
  }

  return (
    <div className="min-h-screen">
      <AmbientBackground />
      <NavBar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-white/50 hover:text-white text-sm mb-6 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          Back to ideas
        </Link>

        {loading && (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-32" />
          </div>
        )}

        {error && <p className="text-red-400">{error}</p>}

        {idea && !loading && (
          <div style={{ animation: 'enterFade 0.35s var(--spring-easing) both' }}>
            <GlassCard>
              {/* Title row with vote widget */}
              <div className="flex items-start gap-4 mb-4">
                <VoteWidget
                  ideaId={idea.id}
                  voteScore={idea.voteScore}
                  userVote={idea.userVote}
                  isAuthenticated={!!currentUser}
                  onToastRequest={() => setShowToast(true)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <h1 className="text-2xl font-bold text-white">{idea.title}</h1>
                    <StatusBadge status={idea.status} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-white/40 text-sm mb-6">
                <span>{idea.category}</span>
                {idea.submittedAt && (
                  <>
                    <span>·</span>
                    <span>{new Date(idea.submittedAt).toLocaleString()}</span>
                  </>
                )}
                {idea.isOwn && (
                  <span
                    style={{
                      background: 'rgba(139,92,246,0.15)',
                      border: '1px solid rgba(139,92,246,0.35)',
                      color: '#a78bfa',
                      borderRadius: '0.375rem',
                      padding: '0.1rem 0.55rem',
                      fontSize: '0.75rem',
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

              <p className="text-white/80 leading-relaxed whitespace-pre-wrap mb-6">{idea.description}</p>

              {idea.attachments && idea.attachments.length > 0 && (
                <div className="flex flex-col gap-2 mb-6">
                  <p className="text-xs text-white/40 uppercase tracking-wide mb-1">Attachments</p>
                  {idea.attachments.map((a) => (
                    <a
                      key={a.id}
                      href={a.url}
                      download={a.originalName}
                      className="inline-flex items-center gap-2 text-violet-400 hover:underline text-sm"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      {a.originalName}
                      <span className="text-white/30 text-xs">({(a.size / 1024).toFixed(0)} KB)</span>
                    </a>
                  ))}
                </div>
              )}

              {idea.adminComment && (
                <div className="mt-6 p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-1">Admin comment · {idea.evaluatedAt ? new Date(idea.evaluatedAt).toLocaleString() : ''}</p>
                  <p className="text-white/80">{idea.adminComment}</p>
                </div>
              )}
            </GlassCard>

            {currentUser?.role === 'admin' && (
              <EvaluationPanel idea={idea} onStatusChange={handleStatusChange} />
            )}
          </div>
        )}
      </main>
      {showToast && <VoteToast onDismiss={() => setShowToast(false)} />}
    </div>
  );
}
