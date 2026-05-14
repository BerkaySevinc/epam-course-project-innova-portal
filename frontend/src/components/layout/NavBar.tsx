import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';

export default function NavBar() {
  const { currentUser, logout } = useAuth();

  return (
    <nav
      className="flex items-center justify-between px-6 py-3 border-b border-white/20"
      style={{
        background: 'rgba(255,255,255,0.07)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        animation: 'enterFade 0.3s var(--spring-easing) both',
      }}
    >
      <div className="flex items-center gap-2 text-white font-semibold text-lg">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        Innova
      </div>
      {currentUser && (
        <div className="flex items-center gap-3">
          <span className="text-white/60 text-sm">{currentUser.name}</span>
          <Button variant="secondary" onClick={logout} className="text-sm py-1 px-3">
            Sign out
          </Button>
        </div>
      )}
    </nav>
  );
}
