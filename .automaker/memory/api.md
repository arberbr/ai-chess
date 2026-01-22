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