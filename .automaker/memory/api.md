---
tags: [api]
summary: api implementation decisions and patterns
relevantTo: [api]
importance: 0.7
relatedFiles: []
usageStats:
  loaded: 0
  referenced: 0
  successfulFeatures: 0
---
# api

### PGN generation abstracted into separate utility module (`pgnExport.ts`) rather than embedded in UI components, with specialized functions for single and bulk exports (2026-01-22)
- **Context:** Export functionality needed across multiple UI surfaces (Game, GameHistory, GameReplay) with different contexts and bulk operations
- **Why:** Separating business logic from UI enables: code reuse across components, independent testing of PGN format correctness, future CLI/API export without UI changes, and easier maintenance of format specifications
- **Rejected:** Embedding generation logic directly in component click handlers creates coupling, makes format changes risky, and prevents reuse
- **Trade-offs:** Additional abstraction layer adds files but provides single source of truth for PGN format - format bugs fixed in one place benefit all export surfaces
- **Breaking if changed:** Moving or renaming pgnExport.ts breaks all three UI components simultaneously; format changes propagate consistently across all exports

#### [Pattern] FEN import was integrated by adding initialFen prop to Game component and handleStartGameFromFen handler in App.tsx, maintaining unidirectional data flow from App -> GameSetup -> Game (2026-01-22)
- **Problem solved:** Adding new game start path (from custom FEN) without breaking existing start flow
- **Why this works:** This maintains React's unidirectional data flow pattern - GameSetup is presentational (doesn't know about FEN logic), App orchestrates state and routing. This makes it possible to have multiple entry points to Game (start fresh vs. start from FEN) while keeping component responsibilities clear.
- **Trade-offs:** Requires passing initialFen through component hierarchy, but this explicitness is maintainable. Alternative of modal directly starting game would be shorter code but harder to debug and test.

### Spectator controls only visible during AI vs AI games, hidden in human vs AI mode (2026-01-22)
- **Context:** Feature needed conditional rendering based on game mode
- **Why:** Human player needs real-time response; pause/step controls only make sense for AI autopilot viewing
- **Rejected:** Showing controls in all modes but disabling them in human mode
- **Trade-offs:** Cleaner UI (no greyed-out controls) but requires game mode awareness in UI component
- **Breaking if changed:** If controls were always rendered, UX would show disabled buttons confusing users about feature availability