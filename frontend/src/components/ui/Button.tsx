import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export default function Button({ variant = 'primary', className = '', children, ...props }: Props) {
  const base =
    'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  const styles = {
    primary: 'bg-violet-600 hover:bg-violet-500 active:scale-95 text-white',
    secondary:
      'bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20',
    danger: 'bg-red-600/80 hover:bg-red-500 active:scale-95 text-white',
  };

  return (
    <button
      {...props}
      className={`${base} ${styles[variant]} ${className}`}
      style={{ transitionTimingFunction: 'var(--spring-easing)', ...props.style }}
    >
      {children}
    </button>
  );
}
