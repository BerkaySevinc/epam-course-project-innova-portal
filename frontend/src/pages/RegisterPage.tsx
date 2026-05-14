import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AmbientBackground from '../components/layout/AmbientBackground';
import GlassCard from '../components/ui/GlassCard';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  const { currentUser, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) navigate('/ideas', { replace: true });
  }, [currentUser, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AmbientBackground />
      <GlassCard className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white mb-1">Create account</h1>
        <p className="text-white/50 text-sm mb-6">Join Innova and start sharing ideas</p>
        <RegisterForm onSubmit={register} onSuccess={() => navigate('/ideas')} />
        <p className="text-center text-white/40 text-sm mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-violet-400 hover:underline">Sign in</Link>
        </p>
      </GlassCard>
    </div>
  );
}
