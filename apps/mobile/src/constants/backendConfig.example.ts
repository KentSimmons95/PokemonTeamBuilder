// Template for apps/mobile/src/constants/backendConfig.ts (gitignored - this
// repo is public, so the real tunnel URL and shared secret must never be
// committed). Copy this file to backendConfig.ts and fill in real values.
//
// apps/server's base URL for the AI Assistant screen's POST /api/chat calls.
//
// Currently a Cloudflare quick tunnel (`cloudflared tunnel --url
// http://localhost:3000`) in front of a locally-run apps/server process -
// the free-hosting POC agreed for Phase C. Quick-tunnel URLs are randomly
// generated and change every time that cloudflared process restarts, so
// this constant needs updating by hand each dev session until a longer-
// lived hosting choice (named tunnel + a real domain, Fly.io, Azure
// Container Apps) replaces it.
export const BACKEND_URL = "https://REPLACE-ME.trycloudflare.com";

// Must match apps/server's ASSISTANT_SHARED_SECRET (.env). Sent as a Bearer
// token on every /api/chat request so the public tunnel URL alone isn't
// enough to use the assistant. Hardcoded client-side like BACKEND_URL -
// this is not real secrecy (anyone with the compiled app bundle could
// extract it), just a gate against someone stumbling onto the bare URL.
// Generate with: node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
export const ASSISTANT_SHARED_SECRET = "REPLACE-ME";
