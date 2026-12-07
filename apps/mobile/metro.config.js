const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// expo-sqlite's web worker imports its wa-sqlite WASM binary directly
// (`import wasmModule from './wa-sqlite/wa-sqlite.wasm'`). Metro's default
// assetExts doesn't include "wasm", so without this the worker bundle fails
// with UnableToResolveError, the worker never starts, and any SQLite call
// on web hangs forever waiting for a reply that never arrives.
config.resolver.assetExts.push("wasm");

module.exports = config;
