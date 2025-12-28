
export type MediaType = 'link' | 'image' | 'video' | 'note';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  content: string; // URL or text
  thumbnail?: string;
  createdAt: number;
  tags?: string[];
  groundingSources?: GroundingSource[];
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  itemIds: string[];
  themeMedia?: {
    url: string;
    type: 'image' | 'video';
  };
}

export interface AppState {
  title: string;
  subtitle: string;
  mainNote: string;
  folders: Folder[];
  mediaItems: Record<string, MediaItem>;
}
