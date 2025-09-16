export interface User {
  userId: string;
  username: string;
  email: string;
  streamingServiceConnections: string[];
  preferences: string[];
  createdAt: Date;
  updatedAt: Date;
  isPremium: boolean;
}

export interface Content {
  contentId: string;
  title: string;
  description: string;
  genres: string[];
  releaseDate: string;
  streamingAvailability: StreamingService[];
  rating: number;
  duration?: string;
  poster: string;
  backdrop?: string;
}

export interface StreamingService {
  platform: string;
  type: 'subscription' | 'rent' | 'buy';
  price?: string;
  quality: string;
  available: boolean;
}

export interface Watchlist {
  watchlistId: string;
  userId: string;
  name: string;
  description: string;
  isPublic: boolean;
  contents: Content[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WatchParty {
  partyId: string;
  contentId: string;
  content: Content;
  hostUserId: string;
  hostUsername: string;
  startTime: Date;
  endTime?: Date;
  platform: string;
  chatEnabled: boolean;
  videoChatEnabled: boolean;
  maxAttendees: number;
  attendees: User[];
  price?: number;
  isPublic: boolean;
  createdAt: Date;
  status: 'scheduled' | 'live' | 'ended';
}

export interface Recommendation {
  recommendationId: string;
  userId: string;
  contentId: string;
  content: Content;
  reason: string;
  type: 'ai' | 'group' | 'trending';
  mood?: string;
  confidence: number;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: Date;
  type: 'message' | 'system' | 'reaction';
}