# Popeye Bugs

- Keep the display name invariant in all 16 locales. Store UI strings in js/i18n.js and language metadata in js/languages.js.
- Use Node 22 or later. Run npm ci, then serve the project root over HTTP. The web game runs entirely from local assets.
- Maintain the fixed 720 × 1280 logical layout. HUD ends at y=144. Controls start at y=1062. Scale pointer coordinates from the canvas bounds.
- js/game.js owns fixed-step simulation and pooled objects. Each chain has its own direction and interpolation state. Do not duplicate movement rules for bosses or split tails. Change balance tables in js/config.js.
- Regenerate js/atlas.js and runtime art with node tools/sprites.mjs. Keep transparent PNG sheets in assets/src. Only derived runtime assets go into the app.
- Run npx playwright install chromium and npm test, or set CHROME_PATH to an existing Chromium executable. Use node --check for all tracked JS, CJS and MJS files.
- Keep live ads out of tests. The web and debug builds simulate rewards. Verify the debug override after editing the build script.
- Use scripts/hazirla.js for Android changes. Do not commit android, dist, node_modules or signing material. The Android workflow runs manually or on pushes to mobil.

- v0.03: wavePlan and waveRng own bounded deterministic endless waves; economy.js owns legacy migration, rewarded/coin unlocks, chest caps. Existing AdMob IDs, consent and cooldowns stay intact. Six costumes use the source alpha sheets and atlas. AAB only on user instruction.
