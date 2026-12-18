// apps/server's base URL + the AI Assistant screen's shared secret for
// POST /api/chat. Both come from EXPO_PUBLIC_* env vars - Expo's CLI
// inlines process.env.EXPO_PUBLIC_* into the JS bundle at build time, so
// this file itself never holds real values and can stay committed.
// Local dev: apps/mobile/.env (gitignored, see .env.example).
// EAS cloud builds: the "preview" environment's vars, set via
// `eas env:set preview --name EXPO_PUBLIC_BACKEND_URL --value ...`.
export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";
export const ASSISTANT_SHARED_SECRET = process.env.EXPO_PUBLIC_ASSISTANT_SHARED_SECRET ?? "";
