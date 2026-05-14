export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'admin';
}

export interface Idea {
  id: number;
  title: string;
  category: 'Technology' | 'Process' | 'People' | 'Customer Experience' | 'Other';
  status: 'Submitted' | 'Under Review' | 'Accepted' | 'Rejected';
  submittedAt: string;
  submitterName?: string;
}

export interface IdeaDetail extends Idea {
  description: string;
  fileUrl?: string;
  fileOriginalName?: string;
  adminComment?: string;
  evaluatedAt?: string;
}

export interface ApiError {
  error: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface IdeaStats {
  Submitted: number;
  'Under Review': number;
  Accepted: number;
  Rejected: number;
}
