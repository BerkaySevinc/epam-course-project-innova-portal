import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AmbientBackground from '../components/layout/AmbientBackground';
import NavBar from '../components/layout/NavBar';
import GlassCard from '../components/ui/GlassCard';
import IdeaForm from '../components/ideas/IdeaForm';
import Button from '../components/ui/Button';
import * as api from '../services/api';
import type { IdeaDetail } from '../types';

export default function SubmitIdeaPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const draftId = id ? Number(id) : undefined;

  const [draft, setDraft] = useState<IdeaDetail | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(!!draftId);
  const [success, setSuccess] = useState(false);

  // Existing draft recovery banner state (for auto-saved drafts discovered on new-idea mount)
  const [orphanDraft, setOrphanDraft] = useState<IdeaDetail | null>(null);
  const [showRecovery, setShowRecovery] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  useEffect(() => {
    if (draftId) {
      api.getIdea(draftId)
        .then(({ idea }) => setDraft(idea as IdeaDetail))
        .catch(() => navigate('/ideas/new'))
        .finally(() => setLoadingDraft(false));
    } else {
      // Check for orphaned auto-saved drafts
      api.getMyIdeas()
        .then(({ ideas }) => {
          const found = ideas.find((i) => i.status === 'Draft');
          if (found) {
            api.getIdea(found.id).then(({ idea }) => {
              setOrphanDraft(idea as IdeaDetail);
              setShowRecovery(true);
            }).catch(() => {/* ignore */});
          }
        })
        .catch(() => {/* ignore */});
    }
  }, [draftId, navigate]);

  async function handleDiscard() {
    if (!orphanDraft) return;
    setDiscarding(true);
    try {
      await api.deleteDraft(orphanDraft.id);
    } catch { /* ignore */ }
    setOrphanDraft(null);
    setShowRecovery(false);
    setDiscarding(false);
  }

  function handleResume() {
    if (orphanDraft) navigate(`/ideas/${orphanDraft.id}/edit`);
  }

  function handleSubmitted() {
    setSuccess(true);
    setTimeout(() => navigate('/'), 1500);
  }

  function handleSaved(savedId: number) {
    if (!draftId) navigate(`/ideas/${savedId}/edit`, { replace: true });
  }

  if (loadingDraft) {
    return (
      <div className="min-h-screen">
        <AmbientBackground />
        <NavBar />
        <main className="max-w-3xl mx-auto px-4 py-8">
          <GlassCard>
            <div className="py-12 text-center text-white/40 text-sm">Loading draft…</div>
          </GlassCard>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AmbientBackground />
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <GlassCard>
          <h1 className="text-2xl font-bold text-white mb-1">
            {draftId ? 'Resume Draft' : 'Submit an Idea'}
          </h1>
          <p className="text-white/50 text-sm mb-6">Share your innovation with the team</p>

          {/* Draft recovery banner */}
          {showRecovery && orphanDraft && !draftId && (
            <div
              className="mb-5 p-4 rounded-xl border border-amber-400/30 flex flex-col sm:flex-row sm:items-center gap-3"
              style={{ background: 'rgba(245,158,11,0.08)', animation: 'enterFade 0.3s var(--spring-easing) both' }}
            >
              <div className="flex-1">
                <p className="text-amber-300 text-sm font-medium">You have an unsaved draft</p>
                <p className="text-amber-300/60 text-xs mt-0.5 truncate">"{orphanDraft.title || 'Untitled'}"</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="secondary" onClick={handleResume} className="text-xs py-1 px-3">Resume</Button>
                <Button variant="danger" onClick={handleDiscard} disabled={discarding} className="text-xs py-1 px-3">
                  {discarding ? '…' : 'Discard'}
                </Button>
              </div>
            </div>
          )}

          {success ? (
            <div className="text-center py-8" style={{ animation: 'enterFade 0.3s var(--spring-easing) both' }}>
              <p className="text-green-400 text-lg font-medium">Idea submitted!</p>
              <p className="text-white/40 text-sm mt-1">Redirecting to ideas list…</p>
            </div>
          ) : (
            <IdeaForm
              draftId={draftId ?? draft?.id}
              initialTitle={draft?.title}
              initialDescription={draft?.description}
              initialCategory={draft?.category}
              initialAttachments={draft?.attachments}
              onSaved={handleSaved}
              onManualSave={() => navigate('/')}
              onSubmitted={handleSubmitted}
            />
          )}
        </GlassCard>
      </main>
    </div>
  );
}
