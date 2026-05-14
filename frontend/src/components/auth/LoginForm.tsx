import { useState, type FormEvent } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface Props {
  onSuccess: () => void;
  onSubmit: (email: string, password: string) => Promise<void>;
}

export default function LoginForm({ onSuccess, onSubmit }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Email is required';
    if (!password) e.password = 'Password is required';
    return e;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);
    try {
      await onSubmit(email, password);
      onSuccess();
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      setApiError(status === 401 ? 'Invalid email or password' : ((err as { message?: string }).message ?? 'Something went wrong'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@epam.com" />
      <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} placeholder="••••••••" />
      {apiError && <p className="text-sm text-red-400">{apiError}</p>}
      <Button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
    </form>
  );
}
