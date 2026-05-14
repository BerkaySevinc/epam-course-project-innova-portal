import type { Idea } from '../../types';
import IdeaCard from './IdeaCard';
import Skeleton from '../ui/Skeleton';

interface Props {
  ideas: Idea[];
  loading: boolean;
}

// Note: Draft ideas are never included in this list.
// The service-layer guard (ideaService.list() → WHERE status != 'Draft')
// ensures drafts cannot reach this component.
export default function IdeaList({ ideas, loading }: Props) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  if (ideas.length === 0) {
    return (
      <div className="text-center py-16 text-white/40">
        <p className="text-lg">No ideas submitted yet</p>
        <p className="text-sm mt-1">Be the first to share an innovation idea!</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" style={{ minHeight: ideas.length * 88 }}>
      {ideas.map((idea, i) => (
        <IdeaCard key={idea.id} idea={idea} index={i} />
      ))}
    </div>
  );
}
