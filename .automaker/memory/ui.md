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

### Achievement tier system (Bronze/Silver/Gold/Platinum) with point multipliers rather than flat point values (2026-01-22)
- **Context:** Need to provide progression incentive and distinguish achievement difficulty/value
- **Why:** Tier system creates perceived progression path (10→30→75→150 points) matching game difficulty curve. Players see both quantitative (points) and qualitative (tier color/name) achievement
- **Rejected:** Flat point system (all 50 points) removes progression incentive. Linear progression (10, 20, 30, 40) less distinctive than multiplier tiers
- **Trade-offs:** Adds point calculation complexity but creates clear visual hierarchy. Point values must be meaningful enough to drive player behavior.
- **Breaking if changed:** Changing point multipliers requires rebalancing entire progression system - may make early achievements seem worthless or late ones impossible

#### [Gotcha] Achievement notifications require explicit auto-dismiss timeout rather than relying on parent component lifecycle (2026-01-22)
- **Situation:** Notification component needs to disappear after achievement unlocked without parent managing timeout logic
- **Root cause:** Notification owns its display lifecycle. If parent manages timeout, notification state couples to parent lifecycle. Component-managed timeout encapsulates behavior and survives parent re-renders.
- **How to avoid:** Adds useEffect with cleanup to notification but keeps concern localized. Requires careful timeout cleanup to avoid memory leaks.

#### [Pattern] Different personality selector layouts for Human vs AI (5-button grid) vs AI vs AI (compact buttons per player) (2026-01-22)
- **Problem solved:** Same feature needed different UI affordances based on game mode constraints
- **Why this works:** Human vs AI can dedicate more space to personality choice with descriptions; AI vs AI needs compactness to show two independent selectors side-by-side
- **Trade-offs:** More UI code branches but better UX per mode; increases maintenance surface for personality UI changes