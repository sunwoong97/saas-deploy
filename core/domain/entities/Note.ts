export interface DashboardNote {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  isPinned: boolean;
  updatedAt: string;
  createdAt: string;
  attachmentCount: number;
  tagNames: string[];
  isFavorite: boolean;
}

export interface NoteDetail {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  excerpt: string;
  updatedAt: string;
  isPinned: boolean;
  tags: string[];
}

export interface RecentNote {
  id: string;
  title: string;
}
