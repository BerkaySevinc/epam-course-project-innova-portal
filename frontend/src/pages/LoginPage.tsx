import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AmbientBackground from '../components/layout/AmbientBackground';
import GlassCard from '../components/ui/GlassCard';
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  const { currentUser, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) navigate('/ideas', { replace: true });
  }, [currentUser, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AmbientBackground />
      <GlassCard className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white mb-1">Welcome back</h1>
        <p className="text-white/50 text-sm mb-6">Sign in to your Innova account</p>
        <LoginForm onSubmit={login} onSuccess={() => navigate('/ideas')} />
        <p className="text-center text-white/40 text-sm mt-4">
          No account?{' '}
          <Link to="/register" className="text-violet-400 hover:underline">Register</Link>
        </p>
      </GlassCard>
    </div>
  );
}
