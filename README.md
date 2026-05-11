# OpenSeat

A mobile app for creating and joining spontaneous hangout sessions with people nearby. Host a session at a location, set the vibe, and let others grab an open seat.

## Screenshots

<p align="center">
  <img src="screenshots/discover.png" width="250" alt="Discover sessions" />
  &nbsp;&nbsp;
  <img src="screenshots/session.png" width="250" alt="Session detail" />
  &nbsp;&nbsp;
  <img src="screenshots/profile.png" width="250" alt="User profile" />
</p>

## Tech Stack

- **Framework:** [Expo](https://expo.dev) (SDK 54) + React Native 0.81
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing)
- **Backend:** [Supabase](https://supabase.com) (auth, database, edge functions)
- **Language:** TypeScript
- **Styling:** PlayfairDisplay custom font, warm color palette (`#FBFAF5` background, `#c0502b` accent)

## Features

- **Browse Sessions** — View nearby hangout sessions on a feed
- **Create Sessions** — Set a location (Google Places autocomplete), time, number of spots, and intent
- **Join Sessions** — Grab an open seat at sessions others have created
- **Spotify Anthem** — Link a song to your profile as your personal anthem with audio preview
- **Profile & Avatars** — Colorful initial-based avatars, profile setup with name/year/major/interests
- **Maps Integration** — Get directions to session locations via Apple Maps, Google Maps, Waze, etc.

## Project Structure

```
app/
  index.tsx          # Auth gate — redirects to welcome, setup, or tabs
  welcome.tsx        # Landing page
  login.tsx          # Authentication
  setup.tsx          # Profile setup (name, year, major, interests)
  create-details.tsx # Session creation details
  session/[id].tsx   # Session detail view
  host/[id].tsx      # Host view for a session
  profile.tsx        # Profile screen
  (tabs)/
    index.tsx        # Session feed (home)
    create.tsx       # Create a new session
    you.tsx          # Your profile & anthem
providers/
  auth-provider.tsx     # Supabase auth context
  session-provider.tsx  # Sessions state management & real-time sync
components/
  AnthemCard.tsx, AnthemLinkModal.tsx, SpotifySearchModal.tsx  # Spotify anthem UI
  AvatarCircle.tsx, ProfileAnthemAvatar.tsx                    # Avatar components
  LocationSearchInput.tsx                                      # Google Places autocomplete
  DirectionsButton.tsx                                         # Map directions launcher
hooks/
  use-auth-context.tsx     # Auth hook
  use-session-context.tsx  # Session data hook
  use-anthem-player.ts     # Spotify preview playback
  use-song-player.ts       # Audio playback utilities
supabase/functions/
  places-autocomplete/     # Google Places Autocomplete proxy
  places-details/          # Google Places Details proxy
  spotify-search/          # Spotify track search proxy
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- iOS Simulator (Xcode) or Android Emulator
- A [Supabase](https://supabase.com) project

### Installation

```bash
# Clone the repo
git clone https://github.com/<your-username>/openseat.git
cd openseat

# Install dependencies
npm install

# Start the dev server
npm start
```

### Running on Device/Simulator

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

### Supabase Setup

1. Create a Supabase project
2. Apply migrations from `supabase/migrations/`
3. Deploy edge functions:
   ```bash
   supabase functions deploy places-autocomplete
   supabase functions deploy places-details
   supabase functions deploy spotify-search
   ```
4. Set required secrets (Google Maps API key, Spotify client credentials) via `supabase secrets set`

## License

MIT
