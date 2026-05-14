import type { Idea } from '../../types';

const COLORS: Record<Idea['status'], string> = {
  Draft: 'bg-white/10 text-white/50 border-white/20',
  Submitted: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Under Review': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  Accepted: 'bg-green-500/20 text-green-300 border-green-500/30',
  Rejected: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export default function StatusBadge({ status }: { status: Idea['status'] }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${COLORS[status]}`}>
      {status}
    </span>
  );
}
