# VejaTV App

Expo React Native app for the VejaTV MVP.

## Run

```bash
npm install
EXPO_PUBLIC_API_URL=http://localhost:8080/api/v1 npx expo start
```

The app expects the API from `../vejatv-api` to be running.

On macOS, install Watchman if Metro crashes with `EMFILE: too many open files, watch`:

```bash
brew install watchman
npm run start:clear
```

## Stack

- Expo React Native
- TypeScript
- React Navigation
- TanStack Query
- Zustand with AsyncStorage for the session placeholder
