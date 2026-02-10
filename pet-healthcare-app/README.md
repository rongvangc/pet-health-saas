# Pet Healthcare - Mobile App

Mobile app quản lý sức khỏe thú cưng, Vietnamese-first UI.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | Expo 54 + React Native 0.81 |
| Routing | Expo Router v6 (file-based) |
| Styling | NativeWind (Tailwind CSS) |
| State | Zustand + React Query |
| Auth | Clerk (@clerk/clerk-expo) |
| Forms | React Hook Form + Zod |
| HTTP | Axios |

## Quick Start

```bash
npm install --legacy-peer-deps
cp .env.example .env    # Add CLERK key, API URL
npm start               # Then press w (web), i (iOS), a (Android)
```

## Commands

```bash
npm start        # Dev server
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser
npx expo start -c  # Clear cache
npx tsc --noEmit    # Type check
```

## Project Structure

```
app/
├── (auth)/        # Login, signup screens
├── (tabs)/        # Main tab navigator
└── _layout.tsx    # Root layout + providers
components/
├── ui/            # Base UI (Button, Input, Card, Avatar, Badge...)
└── features/      # Feature-specific components
lib/
├── api/           # API client + endpoints
├── hooks/         # useAuth, usePets, useAppointments
├── store/         # Zustand stores
└── types.ts       # TypeScript types
constants/         # Colors, Config, Enums
```

## Status

Phase 1 ~35% complete. Auth done, UI components done, screens in progress. Xem [../PLAN.md](../PLAN.md), [../ARCHITECTURE.md](../ARCHITECTURE.md), [../TASKS.md](../TASKS.md) để biết chi tiết.

## Environment Variables

```bash
EXPO_PUBLIC_API_URL=http://localhost:3001
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
```

## License

MIT
