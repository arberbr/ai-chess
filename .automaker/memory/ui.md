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