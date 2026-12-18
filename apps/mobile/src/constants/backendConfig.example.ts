// Template for apps/mobile/src/constants/backendConfig.ts (gitignored - this
// repo is public, so the real shared secret must never be committed).
// Copy this file to backendConfig.ts and fill in real values.
//
// apps/server's base URL for the AI Assistant screen's POST /api/chat calls.
//
// Hosted on Azure Container Apps (resource group pokemon-champions-rg,
// eastus2), auto-deployed on every push to main via the GitHub Actions
// workflow az containerapp up --repo generated. Stable URL - replace the
// placeholder below with the real one from `az containerapp show --name
// pokemon-champions-server -g pokemon-champions-rg --query
// properties.configuration.ingress.fqdn`.
export const BACKEND_URL = "https://REPLACE-ME.azurecontainerapps.io";

// Must match apps/server's ASSISTANT_SHARED_SECRET (.env). Sent as a Bearer
// token on every /api/chat request so the public tunnel URL alone isn't
// enough to use the assistant. Hardcoded client-side like BACKEND_URL -
// this is not real secrecy (anyone with the compiled app bundle could
// extract it), just a gate against someone stumbling onto the bare URL.
// Generate with: node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
export const ASSISTANT_SHARED_SECRET = "REPLACE-ME";
