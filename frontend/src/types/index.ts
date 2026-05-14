export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'admin';
}

export interface Attachment {
  id: number;
  originalName: string;
  size: number;
  mimeType: string;
  url: string;
}

export interface Idea {
  id: number;
  title: string;
  category: 'Technology' | 'Process' | 'People' | 'Customer Experience' | 'Other';
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Accepted' | 'Rejected';
  submittedAt: string | null;
  submitterName?: string;
  voteScore: number;
  userVote: 'up' | 'down' | null;
  isOwn: boolean;
}

export interface IdeaDetail extends Idea {
  description: string;
  fileUrl?: string;
  fileOriginalName?: string;
  adminComment?: string;
  evaluatedAt?: string;
  attachments: Attachment[];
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
