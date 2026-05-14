import { useEffect, useState, useCallback } from 'react';
import * as api from '../services/api';
import type { Idea, IdeaDetail, IdeaStats } from '../types';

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

export function useMyIdeas() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetch = useCallback(() => {
    setLoading(true);
    api.getMyIdeas()
      .then((data) => setIdeas(data.ideas))
      .catch((err: unknown) => setError((err as { message?: string }).message ?? 'Failed to load your ideas'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { ideas, loading, error, refetch: fetch };
}

export function useIdeaStats() {
  const [stats, setStats] = useState<IdeaStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getIdeaStats()
      .then((data) => setStats(data.stats))
      .catch((err: unknown) => setError((err as { message?: string }).message ?? 'Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading, error };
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
