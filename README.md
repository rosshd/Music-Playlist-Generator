# Party Playlists

Collaborative party playlist app with real-time voting and AI suggestions.

## Tech Stack (Locked)

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (TypeScript) - iOS First |
| Backend | Firebase Cloud Functions (Node/TypeScript) |
| Database | Firebase Firestore |
| Auth | Firebase Auth + Spotify OAuth 2.0 (PKCE) |
| AI | OpenAI GPT-4o-mini |
| Hosting | Firebase |

## Project Structure

```
party-playlists/
├── apps/
│   └── mobile/              # React Native app
├── packages/
│   └── shared/              # Shared TypeScript types
├── firebase/
│   ├── functions/           # Cloud Functions
│   │   ├── src/
│   │   │   ├── rooms/       # Room operations
│   │   │   ├── spotify/     # Spotify OAuth
│   │   │   └── openai/      # AI suggestions
│   ├── firestore.rules      # Security rules
│   └── firestore.indexes.json
└── docs/                    # Documentation
```

## Setup

### Prerequisites
- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- React Native environment (Xcode for iOS)
- Spotify Developer account

### Environment Variables

Create `.env` files:

**Root `.env`:**
```bash
# Firebase (for functions)
FIREBASE_PROJECT_ID=your-project-id
```

**`firebase/functions/.env`:**
```bash
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_REDIRECT_URI=partyplaylists://callback
OPENAI_API_KEY=your-openai-key
```

**`apps/mobile/.env`:**
```bash
FIREBASE_API_KEY=your-firebase-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your-sender-id
FIREBASE_APP_ID=your-app-id
SPOTIFY_CLIENT_ID=your-spotify-client-id
```

### Installation

```bash
# Install dependencies
npm install
cd firebase/functions && npm install
cd ../../apps/mobile && npm install

# Setup Firebase
firebase login
firebase use --add your-project-id

# Run emulators
firebase emulators:start

# Run mobile (iOS)
cd apps/mobile
npx pod-install
npm run ios
```

## Cloud Functions

| Function | Purpose |
|----------|---------|
| `createRoom` | Create new playlist room |
| `joinRoom` | Join existing room |
| `proposeTrack` | Add track suggestion |
| `voteOnTrack` | Vote on proposals |
| `reorderTrack` | Host: reorder playlist |
| `lockRoom` | Host: lock/unlock room |
| `publishPlaylist` | Sync to Spotify playlist |
| `generateSuggestions` | AI playlist suggestions |
| `exchangeSpotifyCode` | PKCE token exchange |
| `refreshSpotifyToken` | Refresh Spotify tokens |

## Spotify OAuth (PKCE)

The app uses Authorization Code Flow with PKCE for secure per-user Spotify auth:

1. Generate PKCE challenge (code verifier + code challenge)
2. Open Spotify auth URL with challenge
3. User authorizes, Spotify redirects with code
4. Exchange code + verifier for tokens via Cloud Function
5. Store tokens securely in Firestore (user document)

## Firestore Collections

- `users` - User profiles & Spotify tokens
- `rooms` - Playlist rooms with theme/prompt
- `proposals` - Track suggestions with votes
- `votes` - User votes on proposals
- `suggestions` - AI-generated suggestions
- `presence` - Online status for real-time presence

## Development

```bash
# Start all services
npm run dev              # Turbo runs all apps

# Or individually
firebase emulators:start # Backend + Firestore
cd apps/mobile && npm run ios
```

## Deployment

```bash
# Deploy functions
firebase deploy --only functions

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy mobile - via App Store Connect
```

## License

MIT