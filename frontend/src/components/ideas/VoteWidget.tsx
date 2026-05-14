import { useState } from 'react';
import * as api from '../../services/api';

interface Props {
  ideaId: number;
  voteScore: number;
  userVote: 'up' | 'down' | null;
  isAuthenticated: boolean;
  onToastRequest?: () => void;
}

function formatScore(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 10000) return `${(n / 1000).toFixed(0)}k`;
  if (abs >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function VoteWidget({ ideaId, voteScore: initialScore, userVote: initialVote, isAuthenticated, onToastRequest }: Props) {
  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(initialVote);
  const [loading, setLoading] = useState(false);

  async function handleUpvote(e: React.MouseEvent) {
    e.stopPropagation();
    if (!isAuthenticated) { onToastRequest?.(); return; }
    if (loading) return;

    const prevScore = score;
    const prevVote = userVote;

    if (userVote === 'up') {
      // retract
      setScore(score - 1);
      setUserVote(null);
      setLoading(true);
      try {
        const res = await api.retractVote(ideaId);
        setScore(res.voteScore);
        setUserVote(res.userVote);
      } catch {
        setScore(prevScore);
        setUserVote(prevVote);
      } finally { setLoading(false); }
    } else {
      // cast up (or switch from down)
      setScore(userVote === 'down' ? score + 2 : score + 1);
      setUserVote('up');
      setLoading(true);
      try {
        const res = await api.castVote(ideaId, 'up');
        setScore(res.voteScore);
        setUserVote(res.userVote);
      } catch {
        setScore(prevScore);
        setUserVote(prevVote);
      } finally { setLoading(false); }
    }
  }

  async function handleDownvote(e: React.MouseEvent) {
    e.stopPropagation();
    if (!isAuthenticated) { onToastRequest?.(); return; }
    if (loading) return;

    const prevScore = score;
    const prevVote = userVote;

    if (userVote === 'down') {
      // retract
      setScore(score + 1);
      setUserVote(null);
      setLoading(true);
      try {
        const res = await api.retractVote(ideaId);
        setScore(res.voteScore);
        setUserVote(res.userVote);
      } catch {
        setScore(prevScore);
        setUserVote(prevVote);
      } finally { setLoading(false); }
    } else {
      // cast down (or switch from up)
      setScore(userVote === 'up' ? score - 2 : score - 1);
      setUserVote('down');
      setLoading(true);
      try {
        const res = await api.castVote(ideaId, 'down');
        setScore(res.voteScore);
        setUserVote(res.userVote);
      } catch {
        setScore(prevScore);
        setUserVote(prevVote);
      } finally { setLoading(false); }
    }
  }

  const upActive = userVote === 'up';
  const downActive = userVote === 'down';

  return (
    <div
      className="flex flex-col items-center gap-2 select-none shrink-0"
      style={{
        width: '3rem',
        willChange: 'transform',
        animation: 'enterFade 0.35s var(--spring-easing) both',
      }}
    >
      {/* Upvote */}
      <button
        onClick={handleUpvote}
        aria-label="Upvote"
        disabled={loading}
        className="vote-btn flex items-center justify-center w-8 h-8 rounded-lg"
        style={{
          background: upActive ? 'rgba(34,197,94,0.2)' : 'transparent',
          border: upActive ? '1px solid rgba(34,197,94,0.5)' : '1px solid rgba(255,255,255,0.1)',
          color: upActive ? '#4ade80' : 'rgba(255,255,255,0.4)',
          transform: upActive ? 'scale(1.1)' : 'scale(1)',
          transition: `all 0.25s var(--spring-easing)`,
          cursor: loading ? 'wait' : 'pointer',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path d="M7 1L13 10H1L7 1Z" />
        </svg>
      </button>

      {/* Score */}
      <span
        className={!upActive && !downActive ? 'vote-score-neutral' : ''}
        style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: upActive ? '#4ade80' : downActive ? '#f87171' : 'rgba(255,255,255,0.6)',
          transition: 'color 0.2s ease',
          lineHeight: 1,
          minWidth: '2rem',
          textAlign: 'center',
          padding: '0.35rem 0',
        }}
      >
        {formatScore(score)}
      </span>

      {/* Downvote */}
      <button
        onClick={handleDownvote}
        aria-label="Downvote"
        disabled={loading}
        className="vote-btn flex items-center justify-center w-8 h-8 rounded-lg"
        style={{
          background: downActive ? 'rgba(248,113,113,0.2)' : 'transparent',
          border: downActive ? '1px solid rgba(248,113,113,0.5)' : '1px solid rgba(255,255,255,0.1)',
          color: downActive ? '#f87171' : 'rgba(255,255,255,0.4)',
          transform: downActive ? 'scale(1.1)' : 'scale(1)',
          transition: `all 0.25s var(--spring-easing)`,
          cursor: loading ? 'wait' : 'pointer',
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path d="M7 13L1 4H13L7 13Z" />
        </svg>
      </button>
    </div>
  );
}
