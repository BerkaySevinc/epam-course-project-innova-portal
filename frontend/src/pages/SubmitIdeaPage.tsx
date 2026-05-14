import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AmbientBackground from '../components/layout/AmbientBackground';
import NavBar from '../components/layout/NavBar';
import GlassCard from '../components/ui/GlassCard';
import IdeaForm from '../components/ideas/IdeaForm';
import * as api from '../services/api';

export default function SubmitIdeaPage() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);

  async function handleSubmit(formData: FormData) {
    await api.createIdea(formData);
    setSuccess(true);
    setTimeout(() => navigate('/ideas'), 1500);
  }

  return (
    <div className="min-h-screen">
      <AmbientBackground />
      <NavBar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <GlassCard>
          <h1 className="text-2xl font-bold text-white mb-1">Submit an Idea</h1>
          <p className="text-white/50 text-sm mb-6">Share your innovation with the team</p>
          {success ? (
            <div className="text-center py-8" style={{ animation: 'enterFade 0.3s var(--spring-easing) both' }}>
              <p className="text-green-400 text-lg font-medium">Idea submitted!</p>
              <p className="text-white/40 text-sm mt-1">Redirecting to ideas list…</p>
            </div>
          ) : (
            <IdeaForm onSubmit={handleSubmit} />
          )}
        </GlassCard>
      </main>
    </div>
  );
}
