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
    <div className="min-h-screen">
      <AmbientBackground />
      <NavBar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="mb-6">
          <h1 className="hero-title">
            <span className="hero-line hero-line-1 text-white">Your ideas</span>
            <span className="hero-line hero-line-2">shape the company<span className="cursor">_</span></span>
          </h1>
        </div>

        {/* Layout: pill nav + content */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Pill nav — top on mobile, left on desktop */}
          <div className="md:w-40 flex-shrink-0">
            <PillNav active={activeView} onChange={setActiveView} isAdmin={isAdmin} />
          </div>

          {/* Content area */}
          <div className="flex-1 min-w-0">
            {activeView === 'home' && (
              <>
                <div
                  className="flex justify-end mb-6"
                  style={{ animation: 'enterFade 0.3s var(--spring-easing) 0.5s both', opacity: 0 }}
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
              </>
            )}
            {activeView === 'profile' && <ProfileView />}
            {activeView === 'review' && isAdmin && <ReviewView />}
          </div>
        </div>
      </main>
    </div>
  );
}
