# Party Playlists

A collaborative playlist app for parties - guests propose songs and vote on what plays next.

## Monorepo Structure

```
party-playlists/
├── apps/
│   ├── mobile/          # React Native (iOS-first)
│   └── backend/         # NestJS API
├── packages/
│   └── shared/          # Shared TypeScript types
├── firebase/            # Firebase configuration
└── docs/                # Documentation
```

## Quick Start

```bash
# Install dependencies
npm install

# Run all apps in dev mode
npm run dev

# Or run individually
cd apps/backend && npm run dev
cd apps/mobile && npm run ios
```

## Tech Stack

- **Mobile**: React Native (iOS-first)
- **Backend**: NestJS
- **Shared**: TypeScript types package
- **Database**: Firebase Firestore
- **Build**: Turborepo