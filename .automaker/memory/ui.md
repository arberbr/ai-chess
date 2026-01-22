---
tags: [ui]
summary: ui implementation decisions and patterns
relevantTo: [ui]
importance: 0.7
relatedFiles: []
usageStats:
  loaded: 0
  referenced: 0
  successfulFeatures: 0
---
# ui

#### [Pattern] Export buttons placed in contextually appropriate locations: header for single-game replay, toolbar for bulk history export, end-game action group alongside Analyze/Play Again (2026-01-22)
- **Problem solved:** Users need export capability at different moments: after viewing a replay, browsing history, or immediately after game completion
- **Why this works:** Placement follows user intent patterns - export is a post-game action naturally grouped with other post-game options, minimizing navigation and cognitive load
- **Trade-offs:** Multiple buttons increase component complexity slightly but significantly improve UX by reducing friction for the primary use case

#### [Gotcha] Tests initially tried to use data-testid selectors with pattern matching (data-testid^='square-'), but ChessBoard component didn't implement these. Had to pivot to using chess-board testid instead. (2026-01-22)
- **Situation:** Writing E2E tests to verify FEN import feature works end-to-end with actual board rendering
- **Root cause:** The ChessBoard component didn't have granular square-level testids, only board-level. Attempting to test internal implementation details (individual squares) is fragile. Testing at the component level (board exists and is visible) is more resilient.
- **How to avoid:** Testing board existence is less precise than verifying specific pieces, but it's more maintainable and doesn't require modifying production code for test infrastructure.

#### [Pattern] Speed control implemented with discrete buttons (0.5x, 1x, 2x) and SPECTATOR_SPEED_DELAYS constants, not slider (2026-01-22)
- **Problem solved:** Need user-friendly speed control for watching AI games at different paces
- **Why this works:** Discrete speeds are easier to implement, test, and communicate to user than continuous slider; constants make delays maintainable
- **Trade-offs:** Less granular control but simpler UX; easier to add speeds later via constants