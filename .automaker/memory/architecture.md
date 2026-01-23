---
tags: [architecture]
summary: architecture implementation decisions and patterns
relevantTo: [architecture]
importance: 0.7
relatedFiles: []
usageStats:
  loaded: 0
  referenced: 0
  successfulFeatures: 0
---
# architecture

### Used `data-testid` attributes consistently on all export buttons rather than relying on text/role selectors for test identification (2026-01-22)
- **Context:** Finding and clicking export buttons across multiple components in E2E tests with consistent, reliable selectors
- **Why:** Text selectors (`text=Export`) break with i18n or UI text changes; role selectors unreliable when multiple buttons exist; testid provides explicit, stable contract between tests and implementation
- **Rejected:** Text or ARIA role selectors create fragile coupling to UI text/structure; CSS selectors tie tests to implementation details
- **Trade-offs:** Requires deliberate testid attributes in code (small overhead) but makes tests resilient to styling/text changes
- **Breaking if changed:** Removing testid attributes breaks all tests that depend on them; renaming testid breaks tests referencing that ID

### FEN validation was implemented as a separate utility module (fenValidation.ts) with detailed error messages rather than inline validation logic in the modal component (2026-01-22)
- **Context:** Building user-facing FEN import with validation feedback that needs to explain what's wrong with invalid strings
- **Why:** Separating validation logic enables reuse across components (could be used in other game setup flows), makes logic testable independently, and keeps validation rules centralized and maintainable. User-friendly error messages require detailed error context that's easier to manage in dedicated utility.
- **Rejected:** Could have done validation inline in FenImportModal.tsx, but this couples business logic to UI and makes it harder to test or reuse
- **Trade-offs:** Extra file adds slight complexity, but validation logic is now unit-testable and reusable. Component stays focused on rendering and state management.
- **Breaking if changed:** If FEN validation rules need to change (e.g., support non-standard FEN variants), the centralized utility makes this a single point of change. Removing this separation would scatter validation across components.

### Preset positions were stored in a separate data file (fenPresets.ts) with metadata (difficulty, category, description) rather than hardcoded in component or dynamically fetched (2026-01-22)
- **Context:** Need to provide 30+ preset chess positions for learning/reference
- **Why:** Static data file allows: (1) easy management without API calls or database, (2) metadata-rich positions with difficulty ratings for user guidance, (3) tree-shakeable imports if needed, (4) clear separation of content from logic, (5) version control friendly for curator updates
- **Rejected:** Could fetch from API (adds latency/complexity for static content), hardcode in component (unmaintainable), or use database (overkill for reference data)
- **Trade-offs:** Requires rebuilding to add positions vs. dynamic updates possible with API. But for a learning tool, this is acceptable - positions don't change frequently.
- **Breaking if changed:** Changing data structure (adding fields like 'author' or 'rating') requires updating type definitions and any code that consumes fenPresets. The static nature means changes require app rebuild.

### Custom FEN positions use localStorage (via savedPositions.ts utility) instead of managing in React state/context, with hard limit of 50 entries (2026-01-22)
- **Context:** Allowing users to save their own custom positions for later retrieval
- **Why:** localStorage persists across sessions (better UX than state), is built-in browser API (no dependencies), and the utility wrapper makes it testable and provides type safety. Hard limit of 50 prevents localStorage bloat (typical quota 5-10MB per origin, each FEN is small but unlimited saves could be abused).
- **Rejected:** Could use IndexedDB (overkill for this simple key-value storage), could use infinite saves (but localStorage has quota limits and performance degrades), could store in context (lost on refresh)
- **Trade-offs:** localStorage is synchronous and limited in quota, but for this use case (FEN strings, 50 max) it's appropriate. IndexedDB would be more robust but adds complexity.
- **Breaking if changed:** If storage mechanism changes to IndexedDB or a backend, the savedPositions utility interface would need updating. Any code relying on synchronous access would break with async APIs.

#### [Pattern] Spectator controls implemented as separate hook (useSpectatorControls) rather than embedded in useChessGame (2026-01-22)
- **Problem solved:** Need to manage pause/resume/speed/step state independently from core game logic
- **Why this works:** Separation of concerns - spectator UI state shouldn't pollute game engine logic; enables testing controls independently
- **Trade-offs:** More files/composition but cleaner logic; requires callback coordination between hooks (onSpectatorStepConsumed)

#### [Pattern] Keyboard shortcuts (Space, S, N, 1-3) implemented at Game.tsx level, not in SpectatorControls component (2026-01-22)
- **Problem solved:** Need keyboard access to spectator controls without hardcoding in UI component
- **Why this works:** Keeps SpectatorControls as pure UI component; keyboard handling at container level allows easier remapping and global shortcuts
- **Trade-offs:** More wiring at Game level but better separation; enables keyboard shortcuts to work even when controls not in focus

### Achievement checking triggered post-game completion rather than real-time during gameplay (2026-01-22)
- **Context:** System needs to verify when achievements are unlocked without constantly polling or checking conditions during active game state
- **Why:** Post-game completion avoids performance overhead during gameplay loop and centralizes achievement logic to a single, predictable trigger point. Game component already has natural completion hook.
- **Rejected:** Real-time checking during gameplay moves or event-driven checking throughout game loop would require distributed condition checks and context passing through game logic layers
- **Trade-offs:** Simpler, cleaner architecture but achievements are always one game delayed from potential unlock. Cannot detect achievements mid-game.
- **Breaking if changed:** If achievements need real-time feedback during gameplay (e.g., streak counter updates), entire trigger architecture requires rewrite to event-based system

#### [Pattern] localStorage persistence through dedicated hook (useAchievements) with explicit state shape validation (2026-01-22)
- **Problem solved:** Achievement data must survive page reloads but game has no backend or database
- **Why this works:** Encapsulates serialization/deserialization logic in one place, provides type safety through TypeScript, makes it testable independently. Avoids scattered localStorage.getItem/setItem calls throughout components.
- **Trade-offs:** Adds hook layer but provides single source of truth for state shape. If localStorage quota exceeded or fails, errors centralized to one location.

#### [Pattern] Category-based achievement organization (Victory, Games, Skill, Challenge, Streak, Special) with client-side filtering (2026-01-22)
- **Problem solved:** 35 achievements need organization but no backend categorization system exists
- **Why this works:** Categories provide UX structure without backend requirements. Client-side filtering by category and tier keeps all logic in React state, no API calls needed. Data is static and shipped with app.
- **Trade-offs:** Adding new category requires code change, not data update. But categories are discoverable and performant for small sets.

### Achievement conditions evaluated through static utility function (checkAchievementUnlock) rather than declarative condition DSL (2026-01-22)
- **Context:** 35 achievements each with unique unlock conditions (move counts, opponent types, difficulty levels, streaks)
- **Why:** Static function approach handles complex conditional logic (opponent === 'stockfish-8' AND result === 'win') without inventing DSL. TypeScript enables type-safe condition parameters passed from Game state.
- **Rejected:** Declarative condition DSL (e.g., {type: 'win', opponent: 'stockfish-8', minElo: 2000}) would require DSL interpreter and would be harder to debug
- **Trade-offs:** Function approach is verbose but readable. Adding new condition type requires new function parameter, forcing explicit contract definition.
- **Breaking if changed:** If conditions become extremely complex (nested conditionals, time-based state), function approach becomes hard to maintain - would need DSL or state machine

### Personality modes implemented as orthogonal system affecting AI prompts and temperature, not as separate engine implementations (2026-01-22)
- **Context:** Could have created separate AI engines per personality or modified engine parameters directly
- **Why:** Leverages LLM flexibility through prompt engineering and temperature adjustment; maintains single code path for all personalities; easier to add new personalities without infrastructure changes
- **Rejected:** Separate engine implementations (too complex), direct engine parameter modification (Stockfish doesn't support personality-driven play)
- **Trade-offs:** Simpler implementation but personality effects are prompt-dependent (LLM quality); easier to experiment but less direct control over play style
- **Breaking if changed:** Removing temperature modifiers would flatten personality distinctions; removing personality from prompt would eliminate aggressive/defensive guidance

#### [Pattern] Configuration-driven personality metadata (PERSONALITY_MODES array with name, description, icon) instead of hardcoded throughout (2026-01-22)
- **Problem solved:** Could hardcode personality names and descriptions where used
- **Why this works:** Single source of truth for personality definitions; enables dynamic UI generation; trivial to add new personality without touching UI code
- **Trade-offs:** Extra configuration file/array but gains extensibility; easier to add features like personality difficulty scaling