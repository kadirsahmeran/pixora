<div align="center">

# Pixora

**A modern photo discovery app built with React Native & Expo**

[![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![Expo](https://img.shields.io/badge/Expo_SDK-54-000020?style=flat-square&logo=expo)](https://expo.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com)
[![Unsplash](https://img.shields.io/badge/Unsplash-API-000000?style=flat-square&logo=unsplash)](https://unsplash.com/developers)

</div>

---

## Overview

Pixora is a full-featured photo discovery application that lets users explore millions of high-quality photos powered by the Unsplash API. Users can favorite photos, organize them into collections, and download them directly to their gallery — all within a polished dark-themed interface.

---

## Screenshots

<div align="center">
  <img src="./assets/screenshots/login.jpeg" width="180" />
  <img src="./assets/screenshots/verify.jpeg" width="180" />
  <img src="./assets/screenshots/welcomeScreen.jpeg" width="180" />
  <img src="./assets/screenshots/homeScreen.jpeg" width="180" />
  <img src="./assets/screenshots/search.jpeg" width="180" />
  <img src="./assets/screenshots/details.jpeg" width="180" />
  <img src="./assets/screenshots/collectionsScreen.jpeg" width="180" />
  <img src="./assets/screenshots/favorites.jpeg" width="180" />
  <img src="./assets/screenshots/downloads.jpeg" width="180" />
  <img src="./assets/screenshots/collectionsScreen.jpeg" width="180" />
  <img src="./assets/screenshots/categories.jpeg" width="180" />
  <img src="./assets/screenshots/profile.jpeg" width="180" />
</div>

---

## Features

- **Photo Discovery** — Browse editorial photos with infinite scroll, filter by category, and sort by popularity or recency
- **Search** — Full-text photo search with recent search history and sort options
- **Favorites** — Save photos to your favorites list with one tap
- **Collections** — Create and manage custom photo collections; add or remove photos freely
- **Downloads** — Download full-resolution photos directly to your device gallery
- **Responsive Layout** — Pinterest-style masonry grid on tablets (≥600px), single column on phones
- **Authentication** — Email + OTP verification flow via Supabase Auth
- **Onboarding** — Category picker that personalizes the home feed
- **Profile** — Avatar upload, username editing, password change, and usage stats
- **Dark Theme** — System-wide dark UI with a consistent teal accent color

## Tech Stack

| Layer         | Technology                                       |
| ------------- | ------------------------------------------------ |
| Framework     | React Native (Expo SDK 54)                       |
| Backend       | Supabase (Auth + PostgreSQL + Storage + RLS)     |
| Photo API     | Unsplash API v1                                  |
| Navigation    | React Navigation 6 (Drawer + Tab + Native Stack) |
| Data Fetching | TanStack Query (React Query)                     |
| Forms         | React Hook Form                                  |
| UI Components | Lucide React Native, Expo Linear Gradient        |
| Bottom Sheets | @gorhom/bottom-sheet                             |
| HTTP Client   | Axios                                            |
| File System   | expo-file-system                                 |
| Media         | expo-media-library, expo-image-picker            |

## Project Structure

```
src/
├── api/
│   ├── supabase.js          # Supabase client
│   └── unsplash.js          # Unsplash API + normalizer
├── context/
│   └── AuthContext.js       # Auth state, profile, avatar upload
├── navigation/
│   ├── RootNavigator.js
│   ├── DrawerNavigator.js
│   ├── TabNavigator.js
│   ├── AuthStack.js
│   └── OnboardingStack.js
├── features/
│   ├── home/
│   ├── search/
│   ├── collections/
│   ├── favorites/
│   ├── downloads/
│   ├── profile/
│   └── onboarding/
├── components/
│   ├── PhotoCard.js
│   ├── PhotoList.js
│   ├── BaseBottomSheet.js
│   ├── Button.js
│   ├── Input.js
│   └── ...
├── hooks/
│   ├── usePhotos.js
│   ├── useSearchPhotos.js
│   ├── useFavorites.js
│   ├── useCollections.js
│   ├── useDownloads.js
│   └── ...
└── theme/
    └── colors.js
```

## Database Schema

```
profiles          → id, username, avatar_url, selected_categories
collections       → id, user_id, name, cover_url, photo_count
collection_photos → id, collection_id, photo_id, photo_url, photo_thumb, ...
favorites         → id, user_id, photo_id, photo_url, photo_thumb, ...
downloads         → id, user_id, photo_id, photo_url, photo_thumb, ...
search_history    → id, user_id, query, searched_at
```

All tables have Row Level Security enabled. Triggers handle `photo_count` updates and automatic profile creation on OTP verification.

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- EAS CLI (`npm install -g eas-cli`)
- Supabase account
- Unsplash developer account

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/pixora.git
cd pixora

# Install dependencies
npm install

# Install Expo packages
npx expo install
```

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_UNSPLASH_ACCESS_KEY=your_unsplash_access_key
```

### Supabase Setup

1. Create a new Supabase project
2. Run the migration file in SQL Editor:

```bash
# File located at: supabase/migration.sql
```

3. Create an `avatars` storage bucket (set to public)
4. Add storage RLS policies:

```sql
CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Avatar public read"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');
```

### Running the App

```bash
# Start development server
npx expo start

# Run on Android
npx expo start --android

# Run on iOS
npx expo start --ios
```

### Building with EAS

```bash
# Android APK (internal testing)
eas build --platform android --profile preview

# Android AAB (Play Store)
eas build --platform android --profile production

# iOS (App Store)
eas build --platform ios --profile production
```

## Environment

| Variable                          | Description             |
| --------------------------------- | ----------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`        | Supabase project URL    |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY`   | Supabase anonymous key  |
| `EXPO_PUBLIC_UNSPLASH_ACCESS_KEY` | Unsplash API access key |

## Key Implementation Details

**Optimistic Updates** — Collection and favorite actions update local state immediately without waiting for Supabase, then sync in the background. Errors roll back the optimistic update.

**Photo Data Strategy** — Photos opened from collections or favorites may have incomplete metadata (no photographer info, description). `PhotoDetailScreen` detects incomplete data and fetches full details from Unsplash in the background.

**OTP Avatar Upload** — Avatar upload happens after OTP verification (not during sign-up) because Supabase Storage RLS requires an authenticated session. The avatar URI is passed through navigation params and uploaded once the user is authenticated.

**Cover Photo Logic** — When a photo is removed from a collection, a Supabase trigger (or application-layer fallback) automatically promotes the next available photo as the cover. If the collection becomes empty, `cover_url` is set to `null`.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[MIT](LICENSE)

---

<div align="center">
Built with ❤️ using React Native + Supabase + Unsplash
</div>
