import type { AuthResponse, Idea, IdeaDetail, IdeaStats } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(init?.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });

  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.replace('/login');
    throw new Error('Unauthorized');
  }

  if (res.status === 204) return undefined as T;

  const data = (await res.json()) as T;

  if (!res.ok) {
    throw Object.assign(new Error((data as { error?: string }).error ?? 'Request failed'), {
      status: res.status,
      data,
    });
  }

  return data;
}

export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getIdeas(): Promise<{ ideas: Idea[] }> {
  return request<{ ideas: Idea[] }>('/ideas');
}

export async function getIdea(id: number): Promise<{ idea: IdeaDetail }> {
  return request<{ idea: IdeaDetail }>(`/ideas/${id}`);
}

export async function createIdea(formData: FormData): Promise<{ idea: IdeaDetail }> {
  return request<{ idea: IdeaDetail }>('/ideas', {
    method: 'POST',
    body: formData,
  });
}

export async function updateDraft(id: number, formData: FormData): Promise<{ idea: IdeaDetail }> {
  return request<{ idea: IdeaDetail }>(`/ideas/${id}`, {
    method: 'PATCH',
    body: formData,
  });
}

export async function submitDraft(id: number): Promise<{ idea: IdeaDetail }> {
  const fd = new FormData();
  fd.append('status', 'Submitted');
  return request<{ idea: IdeaDetail }>(`/ideas/${id}`, {
    method: 'PATCH',
    body: fd,
  });
}

export async function deleteDraft(id: number): Promise<void> {
  return request<void>(`/ideas/${id}`, { method: 'DELETE' });
}

export async function removeAttachment(ideaId: number, attachmentId: number): Promise<void> {
  return request<void>(`/ideas/${ideaId}/attachments/${attachmentId}`, { method: 'DELETE' });
}

export async function updateIdeaStatus(
  id: number,
  status: Idea['status'],
  comment?: string
): Promise<{ idea: IdeaDetail }> {
  return request<{ idea: IdeaDetail }>(`/ideas/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, comment }),
  });
}

export async function getMyIdeas(): Promise<{ ideas: Idea[] }> {
  return request<{ ideas: Idea[] }>('/ideas/mine');
}

export async function getIdeaStats(): Promise<{ stats: IdeaStats }> {
  return request<{ stats: IdeaStats }>('/ideas/stats');
}

export async function castVote(
  ideaId: number,
  direction: 'up' | 'down'
): Promise<{ voteScore: number; userVote: 'up' | 'down' }> {
  return request<{ voteScore: number; userVote: 'up' | 'down' }>(`/ideas/${ideaId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ direction }),
  });
}

export async function retractVote(
  ideaId: number
): Promise<{ voteScore: number; userVote: null }> {
  return request<{ voteScore: number; userVote: null }>(`/ideas/${ideaId}/vote`, {
    method: 'DELETE',
  });
}
