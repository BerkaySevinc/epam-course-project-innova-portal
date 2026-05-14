interface Props {
  className?: string;
}

export default function Skeleton({ className = '' }: Props) {
  return (
    <div
      className={`rounded-lg animate-pulse bg-white/10 ${className}`}
    />
  );
}
