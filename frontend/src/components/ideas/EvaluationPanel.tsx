import { useState } from 'react';
import type { IdeaDetail, Idea } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import GlassCard from '../ui/GlassCard';
import Button from '../ui/Button';

const TRANSITIONS: Record<Idea['status'], Idea['status'][]> = {
  Submitted: ['Under Review'],
  'Under Review': ['Accepted', 'Rejected'],
  Accepted: [],
  Rejected: [],
};

interface Props {
  idea: IdeaDetail;
  onStatusChange: (status: Idea['status'], comment?: string) => Promise<void>;
}

export default function EvaluationPanel({ idea, onStatusChange }: Props) {
  const { currentUser } = useAuth();
  const [selected, setSelected] = useState<Idea['status'] | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (currentUser?.role !== 'admin') return null;

  const nextStatuses = TRANSITIONS[idea.status];
  if (nextStatuses.length === 0) return null;

  const needsComment = selected === 'Accepted' || selected === 'Rejected';

  async function handleSubmit() {
    if (!selected) return;
    setError('');
    setLoading(true);
    try {
      await onStatusChange(selected, needsComment ? comment : undefined);
      setSelected(null);
      setComment('');
    } catch (err: unknown) {
      setError((err as { message?: string }).message ?? 'Update failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="mt-6">
      <h2 className="text-white font-semibold mb-3 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
        </svg>
        Admin Evaluation
      </h2>
      <p className="text-white/50 text-sm mb-4">Current status: <strong className="text-white">{idea.status}</strong></p>

      <div className="flex gap-2 flex-wrap mb-4">
        {nextStatuses.map((s) => (
          <Button
            key={s}
            variant={selected === s ? 'primary' : 'secondary'}
            onClick={() => { setSelected(s); setComment(''); }}
          >
            {s === 'Under Review' ? 'Move to Under Review' : s}
          </Button>
        ))}
      </div>

      {selected && needsComment && (
        <div
          className="flex flex-col gap-2"
          style={{ animation: 'enterFade 0.25s var(--spring-easing) both' }}
        >
          <label className="text-sm font-medium text-white/70">Comment <span className="text-red-400">*</span></label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Provide your evaluation comment…"
            className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-violet-400 transition-colors resize-none"
          />
        </div>
      )}

      {error && <p className="text-sm text-red-400 mt-2">{error}</p>}

      {selected && (
        <Button
          className="mt-4"
          onClick={handleSubmit}
          disabled={loading || (needsComment && !comment.trim())}
        >
          {loading ? 'Saving…' : `Confirm: ${selected}`}
        </Button>
      )}
    </GlassCard>
  );
}
