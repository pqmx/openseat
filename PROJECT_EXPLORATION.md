# OpenSeat Project Exploration Report

## Project Overview
**OpenSeat** is a React Native/Expo mobile app for UCLA students to discover and join campus social sessions (meals, study groups, events). Built with TypeScript, Supabase backend, and React Native's native UI patterns.

- **Tech Stack**: Expo 54, React 19, React Native 0.81, TypeScript 5.9, Supabase 2.104
- **Storage**: Expo Secure Store (auth tokens), Supabase PostgreSQL (sessions/attendees/profiles)
- **Styling**: React Native `StyleSheet` API (no styled-components; native platform styling)
- **Font**: PlayfairDisplay (serif) loaded via expo-google-fonts
- **Navigation**: Expo Router (file-based routing, similar to Next.js)

---

## Directory Structure

```
/Users/prestonmamaril/openseat/
├── app/                           # Expo Router screens (file-based routing)
│   ├── (tabs)/                   # Tab-based layout (index, create, you)
│   │   ├── index.tsx            # Feed/home screen with session list
│   │   ├── create.tsx           # Create session flow (step 1: intent + tag)
│   │   ├── you.tsx              # User profile/settings
│   │   └── _layout.tsx          # Tabs layout wrapper
│   ├── session/[id].tsx         # View a specific session as attendee
│   ├── host/[id].tsx            # Host view for created session
│   ├── create-details.tsx       # Create session flow (step 2: location, time, spots)
│   ├── profile.tsx              # User profile edit screen
│   ├── login.tsx                # Auth login
│   ├── welcome.tsx              # Onboarding
│   ├── setup.tsx                # Setup screen
│   ├── _layout.tsx              # Root layout (Auth + SessionProvider + Stack)
│   └── index.tsx                # Entry point redirect
│
├── components/                    # Reusable React Native components
│   ├── SessionCard.tsx           # Card displaying a session
│   ├── PreviewBlock.tsx          # Preview of session being created
│   ├── AvatarCircle.tsx          # User avatar display
│   ├── ProfileAnthemAvatar.tsx   # Profile avatar with anthem
│   ├── AnthemCard.tsx            # Spotify anthem display
│   ├── AnthemHero.tsx            # Full anthem hero section
│   ├── AnthemLinkModal.tsx       # Modal to link Spotify song
│   ├── SpotifySearchModal.tsx    # Spotify track search/select
│   ├── SoundWaveRing.tsx         # Animated audio visualization
│   ├── RadialBars.tsx            # Radial chart visualization
│   ├── PulsingDot.tsx            # Animated pulsing indicator
│   ├── MarqueeText.tsx           # Scrolling text
│   ├── PillTag.tsx               # Tag/badge component
│   └── DirectionsButton.tsx      # Maps link button
│
├── hooks/                         # Custom React hooks
│   ├── use-session-context.tsx   # Session state (createSession, joinSession, etc.)
│   ├── use-auth-context.tsx      # Auth state (user, login, logout)
│   ├── use-song-player.ts        # Audio playback hook
│   └── use-anthem-player.ts      # Spotify anthem playback hook
│
├── providers/                     # React Context providers
│   ├── session-provider.tsx      # Session state + Supabase subscriptions
│   └── auth-provider.tsx         # Auth state + Supabase auth setup
│
├── lib/                          # Utility functions
│   ├── supabase.ts              # Supabase client init (with Expo Secure Store)
│   └── avatar.ts                # Avatar color/initials helpers
│
├── constants/                     # Static data & types
│   └── data.ts                  # Types: Session, Attendee, CurrentUser, SESSIONS seed data
│
├── supabase/
│   └── migrations/              # Database migrations (schema setup)
│       ├── 20260410000000_auto_create_profile_on_signup.sql
│       └── 20260420000000_openseat_schema.sql
│
└── package.json                 # Dependencies (Expo, Supabase, React Native)
```

---

## 1. Directory Structure & Core Patterns

### App Routes (Expo Router)
- **Tab-based**: `(tabs)` group → index (feed), create (session), you (profile)
- **Dynamic routes**: `session/[id]`, `host/[id]` (parameterized screens)
- **Stack-based navigation**: Screens push/pop with slide animation
- **Root layout** (`app/_layout.tsx`) wraps all screens in Auth + Session providers

### Components
- **Functional components** with React hooks
- **React Native UI primitives** (View, Text, ScrollView, TouchableOpacity)
- **StyleSheet.create()** for local styles (no global CSS or styled-components)

### Conventions
- TypeScript strict mode
- Folder structure mirrors feature ownership (components live near usage or in shared folder)
- Constants for hardcoded values (TIMES, SPOTS in create-details.tsx)

---

## 2. Create Session Modal/Flow

### Architecture: Two-Step Flow

**Step 1: `app/(tabs)/create.tsx`**
- Select session **intent** (free-form text field) + **meta tag** (category select)
- Buttons: "next" → routes to step 2
- Type: `useLocalSearchParams` to pass intent + meta forward

**Step 2: `app/create-details.tsx`** ← Create Session Flow Screen
- Input **location** (text field with placeholder)
- Select **time** (pill buttons: 11:30, 12:00, 12:30, 1:00 PM)
- Select **spots open** (pill buttons: 2, 3, 4, 5)
- Preview block shows: "{location} · {time} PM · {spots} spots"
- **"Post Session"** button calls `createSession()` → creates session in DB → navigates to `host/[id]`

### Key Files
- `/Users/prestonmamaril/openseat/app/create-details.tsx` (main form UI, styling, logic)
- `/Users/prestonmamaril/openseat/components/PreviewBlock.tsx` (preview card)
- Hook: `useSessionContext().createSession(input)`

### Data Flow
```
Create Step 1 (intent + tag)
  ↓ useLocalSearchParams
Create Step 2 (location + time + spots)
  ↓ handlePost()
createSession() → Supabase insert → Session created → host/[id] screen
```

### CreateSessionInput Type
```typescript
type CreateSessionInput = {
  intent: string;       // Session description
  location: string;     // Physical location
  time: string;         // Time string (e.g., "12:00 PM")
  spotsTotal: number;   // Max attendees
  tag: string;          // Meta category (study, econ, community, etc.)
};
```

---

## 3. Supabase Integration

### Supabase Client Setup
**File**: `/Users/prestonmamaril/openseat/lib/supabase.ts`

```typescript
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,      // Public URL
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY, // Anon key
  {
    auth: {
      storage: ExpoSecureStoreAdapter,  // Secure token storage
      autoRefreshToken: true,
      persistSession: true,
    }
  }
);
```

### Auth Flow
1. Supabase Auth handles sign-up/login (Google OAuth, email)
2. `AuthProvider` listens to `onAuthStateChange` → loads user profile
3. Tokens stored securely in Expo Secure Store (encrypted device storage)

### Database Tables

**profiles**
```sql
id (pk, uuid from auth.users)
name, initials, color (avatar)
year, major, interests, orgs
music (array of strings)
vibe, fun_fact, favorite_food, hometown
spotify_url, anthem (Spotify track data)
avatar_url (storage path)
```

**sessions**
```sql
id, host_id (user id)
tag, intent, location
start_time (time string)
spots_total, spots_taken
host, host_initials, host_color (denormalized)
created_at, updated_at (timestamps)
```

**attendees**
```sql
id, session_id (fk), user_id (fk)
initials, color, name, year, major, interests
```

### Env Variables
- `EXPO_PUBLIC_SUPABASE_URL` → Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` → Public anon key (safe for client)
- Stored in `.env` file (NOT committed)

---

## 4. Component Patterns & Styling

### Styling Approach
**React Native StyleSheet** (not Tailwind, not styled-components)
- All styles defined inline using `StyleSheet.create()`
- Colors hardcoded as hex strings (#2C2C2A, #c0502b, #FBFAF5, etc.)
- No global theme file (yet)

### Color Palette
```
Primary: #2C2C2A (dark navy/charcoal)
Accent: #c0502b (burnt orange/rust)
Background: #FBFAF5 (off-white)
Secondary BG: #F1EFE8 (light beige)
Text: #1A1916 (dark brown), #5F5E5A (gray), #888780 (light gray)
Borders: rgba(0,0,0,0.06) or rgba(0,0,0,0.14) (subtle)
```

### Avatar Colors (7 colors)
```typescript
type AvatarColor = 'blue' | 'pink' | 'teal' | 'coral' | 'purple' | 'amber' | 'green';
```
Each user assigned deterministically by `getAvatarColor(userId)` hash

### Typography
- **Font Family**: PlayfairDisplay (serif, elegant)
  - Loaded in `app/_layout.tsx` via expo-google-fonts
  - Used for headers/intent text
- **Font Sizes**: 8-20px (mobile-focused)
- **Font Weights**: 400 (regular), 500 (medium)
- **Line Heights**: 17-24px (generous for readability)

### Component Example Pattern
```typescript
// All styling colocated
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBFAF5' },
  text: { fontSize: 14, color: '#2C2C2A' },
  // ...
});

export default function MyComponent() {
  return <View style={styles.container} />;
}
```

### Common UI Patterns
- **Pills/Badges**: Rounded buttons with border toggle (active state changes bg color)
- **Input Fields**: TextInput with border + placeholder styling
- **Cards**: View with border, shadow (minimal), borderRadius
- **Buttons**: TouchableOpacity with activeOpacity + Text label

---

## 5. Constants & Data Structure

### File: `/Users/prestonmamaril/openseat/constants/data.ts`

**Types**
```typescript
type AvatarColor = 'blue' | 'pink' | 'teal' | 'coral' | 'purple' | 'amber' | 'green';

interface Anthem {
  trackId: string;
  name: string;
  artist: string;
  albumArtUrl: string;
  previewUrl: string;
  durationMs: number;
  spotifyUrl: string;
}

interface Session {
  id: string;
  tag: string;                 // "study · econ"
  intent: string;              // "Econ majors grinding..."
  location: string;
  time: string;                // "12:00 PM"
  spotsTotal: number;
  spotsTaken: number;
  avatars: AvatarData[];        // First 3 attendees
  host: string;
  hostInitials: string;
  hostColor: AvatarColor;
  attendees: Attendee[];
}

interface Attendee {
  initials: string;
  color: AvatarColor;
  name: string;
  year: string;                // "3rd"
  major: string;               // "Cognitive Science"
  interests: string[];          // ["Film", "Hiking"]
}

type CurrentUser = {
  id: string;
  name: string;
  initials: string;
  color: AvatarColor;
  avatarUrl: string | null;
  year: string;
  major: string;
  interests: string[];
  music: string[];              // Artists
  vibe: string;                 // Bio-like
  funFact: string;
  favoriteFood: string;
  hometown: string;
  orgs: string[];               // Organizations
  spotifyUrl: string;
  anthem?: Anthem;              // Spotify track
};
```

**Seed Data**
```typescript
SESSIONS: Session[]  // Array of 6 sample sessions for feed
USER: CurrentUser    // Sample user for testing
JOINED_IDS: string[] // Session IDs user has joined (["1", "4"])
```

---

## 6. Hooks & Providers

### `use-session-context.tsx` (Hook)

**Context Type**
```typescript
type SessionData = {
  sessions: Session[];
  joinedSessionIds: string[];
  currentUser: CurrentUser | undefined;
  isLoading: boolean;
  refreshSessions: () => Promise<void>;
  joinSession: (sessionId: string) => Promise<void>;
  leaveSession: (sessionId: string) => Promise<void>;
  createSession: (input: CreateSessionInput) => Promise<string>;
  deleteSession: (sessionId: string) => Promise<void>;
  updateMyProfile: (updates: Partial<Omit<CurrentUser, 'id' | 'initials' | 'color' | 'avatarUrl'>>) => Promise<void>;
  updateAvatar: (localUri: string) => Promise<void>;
};
```

**Usage**
```typescript
const { sessions, currentUser, createSession, joinSession } = useSessionContext();
```

### `session-provider.tsx` (Provider)

**Responsibilities**
1. Fetches all sessions from Supabase on mount
2. Sets up **real-time subscriptions** to sessions + attendees tables
3. Auto-refreshes when app comes to foreground (AppState listener)
4. Memoizes derived values (joinedSessionIds, currentUser) to prevent re-renders
5. Provides all session CRUD operations

**Key Implementation Details**
```typescript
// Debounced refresh (250ms) to batch Realtime events
const scheduleRefresh = useCallback(() => {
  if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
  refreshTimerRef.current = setTimeout(() => {
    void fetchSessions();
  }, 250);
}, [fetchSessions]);

// Supabase real-time subscription
const channel = supabase
  .channel('openseat-sessions')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' }, scheduleRefresh)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'attendees' }, scheduleRefresh)
  .subscribe();
```

**rowToSession() Function**
- Transforms raw Supabase row into typed `Session` object
- Handles nulls, type coercion, attendee-to-avatar mapping (first 3 attendees shown)

### `use-auth-context.tsx` (Hook)

**Context Type**
```typescript
type AuthData = {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: User | null;          // Supabase User object
  profile: any | null;         // Row from profiles table
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};
```

### `auth-provider.tsx` (Provider)

**Responsibilities**
1. Initializes Supabase auth on mount (`getSession()`)
2. Listens to `onAuthStateChange` events (sign-in, sign-out, token refresh)
3. Loads user profile on auth state change
4. Uses ref to prevent stale closure in `refreshProfile()`

**Key Pattern**: Ref for session to avoid dependency in callbacks
```typescript
const sessionRef = useRef<Session | null>(null);
sessionRef.current = session;

const refreshProfile = useCallback(async () => {
  const uid = sessionRef.current?.user?.id;  // Always fresh
  if (uid) await loadProfile(uid);
}, [loadProfile]);  // No session dependency → no re-renders
```

---

## 7. Architecture & Data Flow

### App Initialization
```
app/_layout.tsx
  ↓ useFonts() → load PlayfairDisplay
  ↓ <AuthProvider>
      ↓ <SessionProvider>
          ↓ <Stack> (Expo Router)
              ↓ Routes (tabs, session, create, etc.)
```

### Session Creation Flow
```
(tabs)/create.tsx
  → Select intent + tag
  → useLocalSearchParams() → pass to next screen
  → Navigate to create-details.tsx
      ↓
create-details.tsx
  → Select location, time, spots
  → Preview block shows: "{location} · {time} PM · {spots} spots"
  → "Post Session" button
      ↓
useSessionContext().createSession(input)
  → Supabase: INSERT sessions table
  → Returns session ID
  → Navigate to /host/[id]
      ↓
host/[id].tsx
  → Host view of new session
```

### Session Fetching & Sync
```
SessionProvider.fetchSessions()
  → SELECT * FROM sessions (with attendees join)
  → Transform rows → Session objects
  → setSessions() → re-render consumers
  ↓
Supabase Real-time Listener (postgres_changes)
  → Any session/attendee change → scheduleRefresh()
  → Debounced 250ms → prevents thrashing
  ↓
AppState Listener
  → App comes to foreground → fetchSessions()
```

### Avatar Assignment
```
User signup → Supabase trigger creates profiles row
  → getAvatarColor(userId) → deterministic hash → color
  → getInitials(name) → extract first letters
  → Both derived during SessionProvider init
```

---

## 8. Key Files Summary

| File | Purpose |
|------|---------|
| `app/_layout.tsx` | Root: fonts + providers + Stack |
| `app/(tabs)/create.tsx` | Step 1: Intent + tag selection |
| `app/create-details.tsx` | Step 2: Location, time, spots (CREATE SESSION FORM) |
| `app/session/[id].tsx` | View session as attendee |
| `app/host/[id].tsx` | Host view of created session |
| `lib/supabase.ts` | Supabase client initialization |
| `providers/session-provider.tsx` | Session state + real-time sync |
| `providers/auth-provider.tsx` | Auth state management |
| `hooks/use-session-context.tsx` | Session context hook |
| `hooks/use-auth-context.tsx` | Auth context hook |
| `components/SessionCard.tsx` | Session list card component |
| `components/PreviewBlock.tsx` | Session preview (while creating) |
| `constants/data.ts` | Types + seed data |

---

## 9. Development Patterns & Standards

### No External Styling Libraries
- ✅ React Native StyleSheet
- ❌ No Tailwind/NativeWind
- ❌ No styled-components

### State Management
- React Context + hooks (no Redux/Zustand)
- Supabase real-time for auto-sync
- Memoization to prevent unnecessary re-renders

### Type Safety
- TypeScript strict mode
- Types colocated in constants/data.ts or hooks (contexts)
- Named exports + interfaces

### Navigation
- Expo Router (file-based routing)
- useLocalSearchParams() for inter-screen data passing
- router.push/replace for navigation

### Error Handling
- Try/catch in async operations
- Alert.alert() for user-facing errors
- __DEV__ console.error() for debug logs

### Performance
- Memoized context values (useMemo)
- Refs for non-render data (sessionRef, refreshTimerRef)
- Debounced real-time refreshes (250ms)

---

## 10. Next Steps for Building Features

When adding new features:

1. **Define types** in `constants/data.ts` (or new file if large)
2. **Create component** in `components/` with colocated StyleSheet
3. **Add hook logic** if new state needed (or extend context)
4. **Update provider** if state affects multiple screens
5. **Add route** in `app/` using Expo Router convention
6. **Test with real data** via SessionProvider (or seed SESSIONS constant)

### Color Reference
```
Primary CTA: #2C2C2A (dark)
Active/Accent: #c0502b (rust)
Background: #FBFAF5 (off-white)
Secondary: #F1EFE8 (beige)
Text: #1A1916, #5F5E5A, #888780
Border: rgba(0,0,0,0.06) or 0.14
```

### Example Component Template
```typescript
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
}

export default function MyComponent({ title, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FBFAF5',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    color: '#2C2C2A',
    fontWeight: '500',
  },
});
```

---

Generated: April 27, 2026 | Supabase Auth + Sessions DB | React Native + Expo Router
