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