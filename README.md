# Momentum

Momentum is an Android Expo planner that signs a user in with Google, reads permitted Gmail and Calendar context, generates a focused daily plan, and adds approved tasks to Google Calendar.

## What is included

- Firebase-authenticated API requests; the backend verifies every Firebase ID token.
- Google OAuth tokens encrypted with AES-256-GCM and stored in Firestore in production.
- A real planner flow: generate, add a manual task, regenerate, review, and confirm calendar sync.
- Idempotent calendar writes, so retrying a sync does not duplicate Momentum-created events.
- API validation, strict request-size limits, CORS allowlisting, security headers, rate limiting, and graceful shutdown.
- EAS profiles for development, internal preview, and production Android builds.

## Local setup

Use Node.js 20.19 or later (the Expo SDK 56 minimum) and Bun 1.3 or later.

1. Copy `.env.example` to `.env` and set your Firebase config, Google **web** client ID, and the deployed API URL.
2. Copy `backend/.env.example` to `backend/.env`. For local-only development, set `NODE_ENV=development` and `TOKEN_STORE=memory`; never use that token store in production.
3. Install dependencies:

   ```sh
   bun install
   cd backend && bun install
   ```

4. Start the API, then the Expo development client:

   ```sh
   cd backend && bun run dev
   # In a second terminal at the repository root
   bun start
   ```

The Google Sign-In package requires a development build or a release build. It does not work in Expo Go.

## Production deployment

1. Create a Firebase Admin service account for the same Firebase project and attach it to the backend runtime using Application Default Credentials. Keep the credential outside the repository.
2. Deploy the Express backend behind HTTPS and set `NODE_ENV=production`, `TOKEN_STORE=firestore`, `FIREBASE_PROJECT_ID`, `TOKEN_ENCRYPTION_KEY`, and a restricted `CORS_ORIGINS` list. Generate the encryption key with `openssl rand -base64 32` and store it in your deployment secret manager.
3. In Google Cloud, configure the Android OAuth client for the release signing certificate, configure the web OAuth client and redirect URI, enable Calendar and Gmail APIs, and complete Google verification for the restricted Gmail scope before public launch.
4. In Firebase Authentication, enable Google sign-in and register the Android package/signing certificate.
5. Build an Android release with `eas build --platform android --profile production`. Configure store credentials in EAS rather than committing a keystore.

Before release, add a hosted privacy policy and support URL, complete the Google OAuth consent screen, and test sign-in, planning, calendar synchronization, and a retry after a network failure on a physical device.

## Verification

```sh
bun run typecheck
cd backend && bun run typecheck && bun run build
```

## Project structure

- `src/app/` — Expo Router screens
- `src/lib/` — Firebase, Google sign-in, API client, and planner request helpers
- `components/` — mobile UI components
- `backend/src/` — authenticated Express API, encrypted token store, Google services, and Gemini scheduling
