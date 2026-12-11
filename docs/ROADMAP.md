# Cellwise — Roadmap

`[ ]` todo · `[x]` done. **(manual)** = Dmytro does it (accounts, payments, consoles).
Claude Code ticks coding items after their "Done when" is met and adds a one-line note if anything changed.

Progress: stage 0 — 0/8 · 1 — 6/6 · 2 — 9/9 · 3 — 4/4 · 4 — 11/11 · 5 — 0/7 · 6 — 0/4 · 7 — 0/4

## 0. Accounts and admin (manual, in parallel with code)

- [ ] 0.1 **(manual)** Choose Google Play account type: personal (closed test, 12+ testers for 14 days in a row) or organization (needs D-U-N-S, no closed-test rule).
- [ ] 0.2 **(manual)** Register Google Play Console ($25) and pass identity verification.
- [ ] 0.3 **(manual)** Join Apple Developer Program ($99/year).
- [ ] 0.4 **(manual)** Create AdMob account and the Android + iOS app entries.
- [ ] 0.5 **(manual)** Domain (e.g. `sudokucell.app`) with a privacy policy page and `app-ads.txt` at the root.
- [ ] 0.6 **(manual)** Search "Cellwise" in App Store and Google Play; confirm the name is free.
- [ ] 0.7 **(manual)** Create GitHub repo `cellwise`, commit this starter (CLAUDE.md + docs/).
- [ ] 0.8 **(manual)** Personal account only: start recruiting 15–20 closed testers.

## 1. Scaffold

- [x] 1.1 Expo + TypeScript strict + expo-router with routes `index`, `game`, `stats`, `settings` (placeholder screens).
  Done when: `npx expo start` runs and navigation between all four works.
  Note: Expo SDK 58. Routes live in root `app/`; config is `app.config.ts`. Checked in Expo Go on the iOS simulator by opening each route via deep link.
- [x] 1.2 Tooling: ESLint + Prettier, Jest (`jest-expo`), path aliases, `npm test` and `npm run lint` scripts.
  Done when: `npm test` passes with a sample test.
  Note: Jest runs two projects — `node` (plain Node, for `src/engine` and `tools`) and `app` (`jest-expo`). Also `npm run typecheck` and `npm run format`. `react-dom` pinned to 19.3.0 so npm can resolve expo-router's web peers. ESLint blocks React / Expo / `@/` imports in `src/engine` and `tools`. `npm run lint` lints `app`, `src` and `tools` (`expo lint` alone skips `tools`). `@types/node` 24 (matches CI's Node 24) is a dev dependency for the `tools` scripts.
- [x] 1.3 Theme: `src/ui/theme.ts` with the tokens from CLAUDE.md; Literata + Inter loaded.
  Done when: a placeholder screen renders with paper background and both fonts.
  Note: fonts load at runtime with `useFonts` from per-weight imports (Literata 400–700, Inter 400–600); each weight is its own family because Android ignores `fontWeight` for custom fonts. The paper dot grain is left for the stage 4 screens.
- [x] 1.4 Zustand + MMKV `persist`, first used by the settings store.
  Done when: a toggled setting survives an app restart on device.
  Note: code and Jest tests done (toggle → MMKV, rehydrate restores). MMKV v4 needs `react-native-nitro-modules` as a direct dependency; it does not run in Expo Go. Verified on a real Android phone (dev build): a toggled setting survives an app restart.
- [x] 1.5 EAS: `eas.json` (development / preview / production), bundle ID `app.sudokucell.cellwise`, development build on a real phone. Claude Code prepares the config; **(manual)** Dmytro runs the build.
  Done when: the dev client opens the app on a device.
  Note: config ready — `eas.json` profiles `development` (APK / internal), `development-simulator`, `preview`, `production`; `expo-dev-client` added; EAS project linked via `extra.eas.projectId` in `app.config.ts`. EAS development build opens the app on a real Android phone; local `expo run:android` also works on the emulator. iOS device build still needs 0.3.
- [x] 1.6 GitHub Actions: lint + tests on every push / PR.
  Done when: CI is green on main.
  Note: `.github/workflows/ci.yml` runs lint, typecheck and tests on Node 24 for every push and PR.

## 2. Engine (pure TypeScript, tests first)

- [x] 2.1 Board model: parse / serialize 81-char strings, peers (row / column / box), givens vs entries.
  Note: `src/engine/board.ts` — units / peers tables, digit bit masks, `Board` with givens and notes (bit masks) as plain arrays for JSON autosave.
- [x] 2.2 Moves: set digit, erase, toggle notes, undo history; mistake counting against the solution.
  Note: `src/engine/game.ts`. Rules chosen: a wrong digit counts a mistake and stays in the cell (shown red); a correct digit locks the cell and removes that digit from peer notes; undo restores cells but never gives mistakes back. Undo stores only the changed cells.
- [x] 2.3 Validation: conflicts, completion check.
- [x] 2.4 Backtracking solver + solution counter (stops at 2) for the uniqueness check.
  Note: `src/engine/solver.ts` — bit masks + fewest-candidates-first; `solve` takes an optional RNG so 3.1 can reuse it for random full grids.
- [x] 2.5 Human-style solver, step 1: naked and hidden singles; returns steps `{ technique, cells, digit }`.
  Note: `src/engine/human/` — `nextStep` tries hidden singles (boxes → rows → columns) before naked singles; hidden-single steps also carry the `unit` for hint text. Elimination techniques will add an `eliminations` field to `Step`.
- [x] 2.6 Naked / hidden pairs, pointing pairs.
  Note: `Step` is now a union — placements `{ kind: 'place', … digit }` and eliminations `{ kind: 'eliminate', … digits, units, eliminations }`. `pointingPair` also covers pointing triples. Known grids come from a seeded search over random minimal puzzles; every step is checked against the solution.
- [x] 2.7 Triples, box/line reduction, X-Wing.
  Note: naked and hidden triples share the subset code with pairs; X-Wing is the size-2 case of a generic fish (`findFish`). A seeded run over 4000 random minimal puzzles had no step that contradicts the solution.
- [x] 2.8 XY-Wing, Swordfish, simple chains.
  Note: simple chains are implemented as simple coloring (both wrap and trap). Swordfish is the size-3 fish. XY-Wing and coloring steps carry `groups` (pivot / wings, colour A / colour B) for hint drawing. Seeded run over 4000 random minimal puzzles: no step contradicts the solution.
- [x] 2.9 Rater: difficulty = hardest technique used; needs guessing → rejected.
  Note: `ratePuzzle` in `src/engine/rater.ts` also returns the solution and per-technique counts. A puzzle that logic fills completely is unique by construction. Seeded sample of 4000 random minimal puzzles (no symmetry): easy 43%, medium 16%, hard 1.7%, expert 10%, rejected 29% — Hard is rare, so 3.2 needs a much larger candidate pool (or a generator tuned for Hard) to reach 2000.

Done when (each item): unit tests pass, including at least one known grid per technique.

## 3. Puzzle bank

- [x] 3.1 `tools/generator`: random full grid (randomized backtracking) + symmetric clue removal with uniqueness check.
  Note: `generate.ts` (`randomFullGrid`, `removeClues`, `generatePuzzle`), `symmetry.ts` (`rot180` default, also `rot90`, `mirror`, `diagonal`, `none`), seeded `random.ts`; `tsx` added as a dev dependency. One pass over the orbits leaves a puzzle minimal for its symmetry; `minClues` stops earlier. About 1 ms per puzzle. Seeded sample of 2000 `rot180` puzzles: easy 67%, medium 8%, hard 0.9%, expert 7.5%, rejected 17%.
- [x] 3.2 Rate and bucket into Easy / Medium / Hard / Expert, 2000 each; dedupe by canonical form.
  Note: `bank.ts` builds each level from its own seeded stream and keeps candidates rated at that level. Added a clue floor per level (`LEVEL_PLANS`): Easy 34–38, Medium 28–31, Hard and Expert minimal — minimal Easy puzzles have only ~27 clues. `canonical.ts`: minlex over row/column/band/stack moves, transposition and relabelling (~2 ms per puzzle). Full run, seed 2026: 4.5 min, 0 duplicates; clues avg Easy 36.3, Medium 29.5, Hard 27.2, Expert 27.6; Hard yield 0.9% (230k candidates).
- [x] 3.3 Write `src/puzzles/*.json` (about 1.4 MB in total) + loader that picks an unplayed puzzle id.
  Note: `npm run generate` (seed 2026, about 4.5 min) writes one puzzle per line; 1.5 MB in total. Ids are `<level>-0001`… (`src/puzzles/format.ts`). Loader `src/puzzles/index.ts`: `getPuzzles` requires a level's JSON on first use, `findPuzzle(id)`, `pickPuzzle(level, played, random)` — a random unplayed puzzle, any once all are played. Storing played ids is for the game store (4.2).
- [x] 3.4 Validation script re-checks every puzzle: unique solution and its rated level.
  Done when: the script passes on the full bank and runs in CI.
  Note: `npm run validate:bank` (`tools/generator/validation.ts`) also checks the entry format and ids, that `s` is the solution, the count per level and canonical duplicates across the bank. About 16 s on the full bank; CI step after the tests.

## 4. Screens (match docs/design)

- [x] 4.1 Game screen: grid, highlights, notes, header (timer, mistakes, pause), actions row, 3×3 keypad with remaining counts.
  Note: components in `src/ui/game/` with a pure view model (`model.ts`: cell kinds, highlight order peer < same digit < error < selected, remaining counts, header text); in-memory game store `src/store/game.ts` (persistence and background pause are 4.2). Until 4.3 Pause only stops the clock; until 4.9 / 5.3 Hint reveals the cell directly. Added `react-native-svg` (icons, wavy underline, paper dot grain on every screen) and `@testing-library/react-native`. The grid takes the largest square that fits, in whole-pixel cells. Needs a new dev build (react-native-svg is native); not yet seen on a device.
- [x] 4.2 Game store: new / continue game, autosave after every move, timer pauses in background.
  Note: `useGame` persists to MMKV (key `game`) on every change, saved with the clock stopped at that moment, so time with the app closed never counts. Played puzzle ids live in the same store; `newGame(level)` deals an unplayed one, `restart()` rebuilds the puzzle from its givens. The game screen runs the clock only while it is focused, the app is `active` (`inactive` counts as away), the player has not paused and the board is unsolved. Pause already sets `paused`; the overlay is 4.3. The Continue card is 4.6.
- [x] 4.3 Pause overlay that hides the grid.
  Note: no mockup, so a paper sheet the size of the grid replaces it (no cell is rendered while paused): "Paused", level and time, Resume button; the header button turns into Resume; keys and actions are off. Pause survives an app restart.
- [x] 4.4 Win screen: time, mistakes, hints, previous best, "New best" stamp.
  Note: needed the stats store early (`src/store/stats.ts`, persisted): a dealt or restarted game counts as played, a win adds its time, and replacing or restarting an unfinished game ends the streak. The game screen opens `/win` 0.7 s after the last digit. The stamp also shows on a first win (previous best "—"). Shared `Button` (primary / secondary / link) and `DottedLeader` (SVG, since RN has no dotted single-side borders).
- [x] 4.5 Three-mistakes bottom sheet: Second chance / Restart this puzzle / New game (rewarded stubbed for now).
  Note: the sheet slides up (RN `Animated`) over a dim scrim and hides the board from screen readers; the clock stops. Second chance adds an extra life per use (`extraLives`, so the header reads "3 of 4 mistakes" and the next sheet "Four mistakes."); it is not limited and calls the store directly until 4.9 / 5.3. New game deals another puzzle of the same level right away instead of going Home. With the limit off the sheet never shows.
- [x] 4.6 Home: Continue card, difficulty list, Stats / Settings / Remove ads, banner slot.
  Note: Continue shows only for an unfinished game (level · time · mistakes, counting second chances). Picking a level while a game is in progress asks first (system alert: Cancel / New game), since the old game then counts as a loss for the streak. Remove ads shows "Coming soon" until 5.6. `src/ads/BannerSlot.tsx` renders nothing until 5.2.
- [x] 4.7 Stats per difficulty: played, won %, best and average time, current and best streak.
  Note: opens on the tab of the current (or last) game's level, Easy otherwise. "Played" counts every dealt game, so a game in progress lowers the win %; times show "—" until the first win. Shared `PageHeader` (back + title) for Stats and Settings; back falls back to Home.
- [x] 4.8 Settings: mistake limit, highlights, sounds, haptics, theme, purchases, privacy rows.
  Note: paper switches drawn to the mockup instead of the platform `Switch` (role switch for screen readers). Remove ads, Restore purchases and Ad privacy choices show "Coming soon" until 5.6 / 5.1; Privacy policy waits on its URL (0.5, manual). The Remove ads price pill appears with RevenueCat in 5.6. Dark and System are saved but look like Light until 4.11; Sounds has no sounds yet.
- [x] 4.9 Wallet store (`balance`, `earn`, `spend`) used by Hint and Second chance.
  Note: one numeric balance (persisted, key `wallet`) and `PRICES` (hint 1, second chance 1). The game store's `hint()` and `secondChance()` spend from it and do nothing when it is short; `payFor(item, apply)` in `src/ads/rewarded.ts` shows a rewarded ad only when the balance is short and earns the price first. `showRewarded()` gives the reward at once until 5.3.
- [x] 4.10 Haptics and small animations (digit placed, row / column / box completed).
  Note: `expo-haptics` added (native: needs a new dev build). Light tap for a right digit, firmer one when it completes a row / column / box, error and success notifications for a mistake and the solving move; off with the Haptics setting. Feedback comes from a store subscription (`useMoveFeedback`), so hints count and undo / restart do not. The placed digit springs in and completed units flash in a wave from it. Animations use React Native's `Animated` with the native driver, like the 4.5 sheet, so `react-native-reanimated` is not added yet. Not yet felt on a device.
- [x] 4.11 Dark theme.
  Note: no mockup, so the night palette is derived from the light tokens (warm charcoal paper, light ink, lighter ink-blue and red pencil) and checked for contrast in tests. Every component moved from static `colors` / `type` to `makeStyles()` / `useTheme()`; the grid passes its styles down so the 81 cells don't each subscribe. System follows the device: `userInterfaceStyle` is now `automatic` in `app.config.ts` (native setting, so it needs the new dev build). The status bar flips with the theme. Not yet seen on a device.

Done when (stage): a full game can be played from Home to Win screen offline on a device.

## 5. Monetization

- [ ] 5.1 AdMob SDK init, UMP consent form on first launch, ATT prompt on iOS, config plugin set up.
- [ ] 5.2 Adaptive banner on Home and Stats; game-screen banner behind the `banner_on_game_screen` flag.
- [ ] 5.3 Rewarded ads for Hint and Second chance through the wallet; buttons disabled until loaded.
- [ ] 5.4 Interstitial policy service driven by Remote Config; shown only between a completed board and the win screen; preloaded.
- [ ] 5.5 Firebase: Analytics events (`game_start`, `game_complete`, `mistake_limit`, `hint_used`, `ad_*`), Crashlytics, Remote Config defaults.
- [ ] 5.6 RevenueCat: `remove_ads` non-consumable, Restore purchases, ads gated by the entitlement.
- [ ] 5.7 Verified on device: sandbox purchase turns off banners and interstitials; rewarded still works.

## 6. Pre-release

- [ ] 6.1 App icon, splash screen, store screenshots and description (English).
- [ ] 6.2 **(manual)** Data safety (Play) and App Privacy (Apple) forms; privacy policy URL; `app-ads.txt` verified in AdMob.
- [ ] 6.3 Target API level meets the current Google Play requirement; production builds via EAS.
- [ ] 6.4 QA pass: offline, background / resume, small screens, dark theme, accessibility labels.

## 7. Test and release

- [ ] 7.1 **(manual)** Closed test track with 15–20 testers for 14 consecutive days (personal account).
- [ ] 7.2 Fix feedback; **(manual)** apply for production access.
- [ ] 7.3 TestFlight build; **(manual)** App Store review.
- [ ] 7.4 Release: real AdMob units on; watch Crashlytics and the AdMob policy center.

## Later (v1.1+)

Daily challenge and streaks · auto-notes · hints that explain the technique · Killer / Diagonal · accounts, sync, leaderboards · ad mediation (AppLovin MAX) · coins via RevenueCat virtual currency.
