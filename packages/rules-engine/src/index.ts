// Deterministic verification logic (team legality, stat calculations, type
// effectiveness, speed tiers, damage ranges) lives here. This package must stay
// free of UI and network/AI-provider dependencies so it can run identically
// offline on-device and inside the AI assistant's tool-calling layer on the
// server, per the "AI recommends, rules engine verifies" principle.

export const RULES_ENGINE_PACKAGE_VERSION = "0.0.1";
