import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  onDismiss: () => void;
}

export default function VoteToast({ onDismiss }: Props) {
  const navigate = useNavigate();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(onDismiss, 4000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [onDismiss]);

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(var(--glass-blur))',
        WebkitBackdropFilter: 'blur(var(--glass-blur))',
        border: '1px solid var(--glass-border)',
        borderRadius: '0.75rem',
        padding: '0.75rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
        animation: 'toastIn 0.35s var(--spring-easing) both',
        willChange: 'transform',
      }}
    >
      <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
        You must be logged in to vote
      </span>
      <button
        onClick={() => navigate('/login')}
        style={{
          background: 'rgba(139,92,246,0.25)',
          border: '1px solid rgba(139,92,246,0.5)',
          borderRadius: '0.5rem',
          color: '#a78bfa',
          fontSize: '0.85rem',
          fontWeight: 600,
          padding: '0.3rem 0.75rem',
          cursor: 'pointer',
          transition: 'all 0.2s var(--spring-easing)',
          whiteSpace: 'nowrap',
        }}
      >
        Log in
      </button>
    </div>
  );
}
