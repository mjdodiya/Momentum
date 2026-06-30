# Momentum

Momentum is a cross-platform Expo app and backend service for AI-powered schedule planning. It combines a React Native Expo client with a Node/Express backend that integrates Google Calendar, Gmail, and Gemini-style scheduling optimization.

## Key Features

- Expo Router-based React Native app
- Firebase authentication and Google Sign-In support
- AI-powered day planning and timeline insights
- Google Calendar event sync and Gmail task discovery
- Backend Express API for secure Google OAuth exchange and schedule generation

## Repository Structure

- `package.json` - root app dependencies and Expo scripts
- `src/app/` - Expo router screens and app entry points
- `src/lib/` - app utility modules for auth, Firebase, and planner logic
- `components/` - reusable UI components
- `backend/` - backend service with Express, Google APIs, and Gemini integration

## Prerequisites

- Node.js installed
- npm available
- Android Studio / Xcode / device for mobile testing (optional)
- Google Cloud OAuth credentials for backend usage

## Setup

### 1. Install dependencies

From the project root:

```bash
npm install
```

Then install backend dependencies:

```bash
cd backend
npm install
```

### 2. Configure environment variables

Create a `.env` file at the project root with the required values.

Example variables used by the app:

```env
EXPO_PUBLIC_GEMINI_API_KEY=YOUR_GEMINI_API_KEY
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=YOUR_GOOGLE_WEB_CLIENT_ID
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_FIREBASE_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_FIREBASE_AUTH_DOMAIN
EXPO_PUBLIC_FIREBASE_PROJECT_ID=YOUR_FIREBASE_PROJECT_ID
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_FIREBASE_STORAGE_BUCKET
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_FIREBASE_MESSAGING_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID=YOUR_FIREBASE_APP_ID
```

Example variables used by the backend:

```env
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI=http://localhost:4000/oauth2callback
```

> Do not commit your `.env` file or secret credentials to source control.

### 3. Start the backend

From `backend/`:

```bash
npm run dev
```

Or build and start for production:

```bash
npm run build
npm start
```

### 4. Start the Expo app

From the project root:

```bash
npm start
```

You can also launch directly on Android, iOS, or web:

```bash
npm run android
npm run ios
npm run web
```

## How it works

1. The app authenticates the user via Firebase and Google Sign-In.
2. The backend exchanges a Google auth code for long-lived access tokens.
3. The backend fetches calendar events and Gmail task context.
4. AI scheduling logic generates an optimized day plan.
5. The user can sync approved tasks back to Google Calendar.

## App Notes

- The home screen currently includes a mock planner load flow with sample timeline items.
- The backend stores tokens in memory for demo purposes; production should use a persistent secure database.
- `src/app/home.tsx` contains the main planner UI flow.

## Development scripts

- `npm start` - launch Expo developer tools
- `npm run android` - build and run on Android device/emulator
- `npm run ios` - build and run on iOS simulator/device
- `npm run web` - start the app in web mode
- `npm run lint` - run Expo linting
- `npm run reset-project` - reset starter project structure

Backend scripts in `backend/package.json`:

- `npm run dev` - run backend with `ts-node`
- `npm run build` - compile backend TypeScript to `dist`
- `npm start` - run compiled backend

## Useful files

- `backend/src/index.ts` - Express routes for auth exchange, schedule generation, and calendar sync
- `backend/src/services/googleServices.ts` - Google Calendar and Gmail integration code
- `backend/src/services/geminiService.ts` - AI schedule optimization service
- `src/lib/firebase.ts` - Firebase initialization
- `src/lib/auth.ts` - authentication helpers

## License

This project is licensed under the terms in the `LICENSE` file.
