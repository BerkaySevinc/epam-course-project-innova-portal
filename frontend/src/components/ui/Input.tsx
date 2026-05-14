import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function Input({ label, error, className = '', ...props }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-white/70">{label}</label>
      <input
        {...props}
        className={`px-3 py-2 rounded-lg bg-white/10 border ${
          error ? 'border-red-400' : 'border-white/20'
        } text-white placeholder-white/30 focus:outline-none focus:border-violet-400 transition-colors ${className}`}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
