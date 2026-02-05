export enum RoomStatus {
  LOBBY = 'lobby',
  LIVE = 'live',
  LOCKED = 'locked',
  ARCHIVED = 'archived',
}

export enum SyncMode {
  LIVE = 'live',
  MANUAL = 'manual',
}

export interface Room {
  id: string;
  name: string;
  hostUid: string;
  status: RoomStatus;
  themePrompt: string;
  yearMin: number;
  yearMax: number;
  syncMode: SyncMode;
  spotifyPlaylistId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum MemberRole {
  HOST = 'host',
  GUEST = 'guest',
}

export enum PresenceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
}

export interface RoomMember {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: MemberRole;
  spotifyConnected: boolean;
  joinedAt: Date;
  lastActiveAt: Date;
  presence: PresenceStatus;
}

export enum ProposalSource {
  USER = 'user',
  AI = 'ai',
}

export enum ProposalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  QUEUED = 'queued',
}

export interface Proposal {
  id: string;
  roomId: string;
  spotifyTrackId: string;
  trackName: string;
  artistName: string;
  albumName?: string;
  imageUrl?: string;
  releaseYear?: number;
  proposedByUid: string;
  source: ProposalSource;
  status: ProposalStatus;
  voteCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vote {
  id: string;
  proposalId: string;
  uid: string;
  value: 1 | -1;
  createdAt: Date;
}

export enum EventType {
  JOIN = 'join',
  LEAVE = 'leave',
  PROPOSE = 'propose',
  VOTE = 'vote',
  APPROVE = 'approve',
  REJECT = 'reject',
  LOCK = 'lock',
  UNLOCK = 'unlock',
  PUBLISH = 'publish',
  AI_GENERATE = 'ai_generate',
  REORDER = 'reorder',
  UPDATE = 'update',
}

export interface RoomEvent {
  id: string;
  type: EventType | string;
  uid?: string;
  payload: Record<string, unknown>;
  createdAt: Date;
}

export interface SpotifyIntegration {
  uid: string;
  spotifyUserId: string;
  accessToken?: string;
  refreshTokenEncrypted: string;
  scopes: string[];
  updatedAt: Date;
}

// Legacy types for backwards compatibility
export interface User {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  spotifyConnected: boolean;
  spotifyAccessToken?: string;
  spotifyRefreshToken?: string;
  spotifyTokenExpiry?: Date;
  createdAt: Date;
}

export interface RoomPresence {
  userId: string;
  roomId: string;
  isOnline: boolean;
  lastSeen: Date;
}

export interface AISuggestion {
  id: string;
  roomId: string;
  trackId: string;
  trackName: string;
  artistName: string;
  albumName?: string;
  reason: string;
  confidence: number;
  createdAt: Date;
}