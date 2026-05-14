import { useState } from 'react';
import { Link } from 'react-router-dom';
import AmbientBackground from '../components/layout/AmbientBackground';
import NavBar from '../components/layout/NavBar';
import PillNav from '../components/layout/PillNav';
import IdeaList from '../components/ideas/IdeaList';
import Button from '../components/ui/Button';
import ProfileView from './ProfileView';
import ReviewView from './ReviewView';
import { useIdeas } from '../hooks/useIdeas';
import { useAuth } from '../hooks/useAuth';

type ActiveView = 'home' | 'profile' | 'review';

export default function IdeasPage() {
  const { ideas, loading, error } = useIdeas();
  const { currentUser } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col">
      <AmbientBackground />
      <NavBar />

      <div className="flex flex-col md:flex-row flex-1">
        {/* Left pill nav — horizontal strip on mobile, vertical sidebar on desktop */}
        <aside
          className="flex-shrink-0 md:w-52 border-b md:border-b-0 md:border-r px-4 py-4 md:py-6"
          style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}
        >
          <PillNav active={activeView} onChange={setActiveView} isAdmin={isAdmin} />
        </aside>

        {/* Content area — fully changes per view */}
        <main className="flex-1 px-6 py-8 md:px-10 overflow-auto">
          <div className="max-w-5xl mx-auto">
          {activeView === 'home' && (
            <div key="home" style={{ animation: 'enterFade 0.35s var(--spring-easing) both', opacity: 0 }}>
              <div className="mb-6">
                <h1 className="hero-title">
                  <span className="hero-line hero-line-1 text-white">Your ideas</span>
                  <span className="hero-line hero-line-2">shape the company<span className="cursor">_</span></span>
                </h1>
              </div>
              <div
                className="flex justify-end mb-6"
                style={{ animation: 'enterFade 0.3s var(--spring-easing) 0.2s both', opacity: 0 }}
              >
                <Link to="/ideas/new">
                  <Button>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Submit Idea
                  </Button>
                </Link>
              </div>
              {error && <p className="text-red-400 mb-4">{error}</p>}
              <IdeaList ideas={ideas} loading={loading} />
            </div>
          )}
          {activeView === 'profile' && <ProfileView />}
          {activeView === 'review' && isAdmin && <ReviewView />}
          </div>
        </main>
      </div>
    </div>
  );
}
