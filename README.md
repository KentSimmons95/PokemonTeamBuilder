# Pokémon Champions AI Team Builder

See `ARCHITECTURE.md` for the stack decision, rationale and repository
structure, and `Pokemon_Champions_App_Project_Brief.txt` for the original
product brief.

## Setup

```bash
corepack enable          # or: npm install -g pnpm
pnpm install
```

## Common commands

```bash
pnpm -r run build        # build all packages
pnpm -r run typecheck    # typecheck all packages/apps
pnpm -r run test         # run all test suites
pnpm --filter @pokemon-champions/server run dev    # run the backend placeholder
cd apps/mobile && npx expo start                   # run the mobile app
```
