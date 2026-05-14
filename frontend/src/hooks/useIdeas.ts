import { useEffect, useState, useCallback } from 'react';
import * as api from '../services/api';
import type { Idea, IdeaDetail } from '../types';

export function useIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getIdeas()
      .then((data) => setIdeas(data.ideas))
      .catch((err: unknown) => setError((err as { message?: string }).message ?? 'Failed to load ideas'))
      .finally(() => setLoading(false));
  }, []);

  return { ideas, loading, error };
}

export function useIdea(id: number) {
  const [idea, setIdea] = useState<IdeaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetch = useCallback(() => {
    setLoading(true);
    api.getIdea(id)
      .then((data) => setIdea(data.idea))
      .catch((err: unknown) => setError((err as { message?: string }).message ?? 'Failed to load idea'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  return { idea, loading, error, refetch: fetch };
}
