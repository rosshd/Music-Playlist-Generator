# Party Playlists

A collaborative party playlist app where users create rooms, propose tracks, vote on songs, and generate AI-powered playlist suggestions. Built with React Native, NestJS, and Firebase.

## Tech Stack (Locked)

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (TypeScript) - iOS First |
| Backend | NestJS REST API (Node/TypeScript) |
| Database | Firebase Firestore |
| Auth | Firebase Auth + Spotify OAuth 2.0 (PKCE) |
| AI | OpenAI GPT-4o-mini |
| Hosting | Firebase + Cloud Run (future) |

## Project Structure

```
party-playlists/
├── apps/
│   ├── mobile/              # React Native app
│   │   ├── src/
│   │   │   ├── screens/     # Auth, Home, Room, HostControls, PlaylistResult
│   │   │   ├── components/  # Reusable UI components
│   │   │   ├── hooks/       # Custom React hooks
│   │   │   └── utils/       # Helper functions
│   │   └── package.json
│   └── backend/             # NestJS REST API
│       ├── src/
│       │   ├── auth/        # Firebase auth middleware
│       │   ├── rooms/       # Room CRUD, proposals, votes
│       │   ├── spotify/     # Spotify OAuth, search
│       │   ├── ai/          # OpenAI integration
│       │   └── firestore/   # Firestore service
│       └── package.json
├── packages/
│   └── shared/              # Shared TypeScript types
│       └── src/types.ts
├── firebase/
│   ├── functions/           # Cloud Functions (triggers)
│   │   └── src/triggers/    # Vote aggregation, sync
│   ├── firestore.rules      # Security rules
│   └── firestore.indexes.json
└── docs/                    # Documentation
```

## Firestore Data Model

### Collections

**rooms/{roomId}**
- `name`: string
- `hostUid`: string
- `status`: "lobby" | "live" | "locked" | "archived"
- `themePrompt`: string
- `yearMin`: number
- `yearMax`: number
- `syncMode`: "live" | "manual"
- `spotifyPlaylistId`: string (optional)
- `createdAt`, `updatedAt`: timestamps

**rooms/{roomId}/members/{uid}**
- `displayName`: string
- `photoURL`: string (optional)
- `role`: "host" | "guest"
- `spotifyConnected`: boolean
- `joinedAt`, `lastActiveAt`: timestamps
- `presence`: "online" | "offline"

**rooms/{roomId}/proposals/{proposalId}**
- `spotifyTrackId`: string
- `trackName`, `artistName`, `albumName`: strings
- `imageUrl`: string (optional)
- `releaseYear`: number (optional)
- `proposedByUid`: string
- `source`: "user" | "ai"
- `status`: "pending" | "approved" | "rejected" | "queued"
- `voteCount`: number
- `createdAt`, `updatedAt`: timestamps

**rooms/{roomId}/votes/{voteId}** (voteId = `{proposalId}_{uid}`)
- `proposalId`: string
- `uid`: string
- `value`: 1 | -1
- `createdAt`: timestamp

**rooms/{roomId}/events/{eventId}**
- `type`: "join" | "propose" | "vote" | "lock" | "publish" | "ai_generate" | "reorder"
- `uid`: string (optional)
- `payload`: object
- `createdAt`: timestamp

## Quick Start

### Prerequisites
- Node.js 20+ (use nvm: `nvm use 20`)
- pnpm: `npm install -g pnpm`
- Firebase CLI: `npm install -g firebase-tools`
- React Native environment (Xcode for iOS)

### Installation

```bash
# Install dependencies
pnpm install

# Setup Firebase
firebase login
firebase use --add your-project-id
```

### Environment Variables

**`apps/backend/.env`:**
```bash
PORT=3001
FIREBASE_PROJECT_ID=your-project-id
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
SPOTIFY_REDIRECT_URI=partyplaylists://callback
OPENAI_API_KEY=your-openai-key
```

**`apps/mobile/.env`:**
```bash
FIREBASE_API_KEY=your-firebase-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
API_URL=http://localhost:3001
SPOTIFY_CLIENT_ID=your-spotify-client-id
```

### Development

```bash
# Start all services
pnpm dev              # Backend + Mobile Metro + Functions

# Or individually
cd apps/backend && pnpm dev      # NestJS on port 3001
cd apps/mobile && pnpm dev       # Metro bundler
cd firebase/functions && pnpm dev # Firebase emulators
```

### Deployment

```bash
# Deploy backend
firebase deploy --only functions

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy mobile - via App Store Connect
```

## API Endpoints

### Rooms
- `POST /rooms` - Create room
- `GET /rooms/:roomId` - Get room
- `POST /rooms/:roomId/join` - Join room
- `POST /rooms/:roomId/leave` - Leave room
- `PATCH /rooms/:roomId` - Update room (host only)
- `POST /rooms/:roomId/lock` - Lock room (host)
- `POST /rooms/:roomId/unlock` - Unlock room (host)

### Proposals
- `POST /rooms/:roomId/proposals` - Add proposal
- `DELETE /rooms/:roomId/proposals/:proposalId` - Delete proposal
- `POST /rooms/:roomId/proposals/:proposalId/vote` - Vote
- `POST /rooms/:roomId/proposals/:proposalId/approve` - Approve (host)
- `POST /rooms/:roomId/proposals/:proposalId/reject` - Reject (host)

### Spotify
- `GET /spotify/auth-url` - Get OAuth URL
- `POST /spotify/callback` - Exchange code for tokens
- `GET /spotify/search?query=&yearMin=&yearMax=` - Search tracks
- `GET /spotify/tracks/:id` - Get track details

### AI
- `POST /rooms/:roomId/ai/generate` - Generate AI suggestions

## Firestore Triggers

- **onVoteWrite**: Recomputes proposal voteCount on vote changes
- **onProposalApproved**: Queues Spotify sync for live mode
- **onMemberActivity**: Updates user presence

## MVP Behavior Rules

1. Any member can add proposals
2. One vote per user per proposal
3. Host can approve/reject proposals
4. Host can lock room (blocks new proposals)
5. Sync modes:
   - **Manual**: Only sync on host action
   - **Live**: Auto-sync approved tracks to Spotify

## Not Implemented (Deferred)

- In-app Spotify playback SDK
- Advanced CRDT-based reordering
- Multi-provider support (Apple Music, YouTube)
- Full personalization based on listening history

## License

MIT