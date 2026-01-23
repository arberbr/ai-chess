---
tags: [database]
summary: database implementation decisions and patterns
relevantTo: [database]
importance: 0.7
relatedFiles: []
usageStats:
  loaded: 0
  referenced: 0
  successfulFeatures: 0
---
# database

#### [Pattern] Achievement state shape includes 'isNew' flag and 'recentlyUnlocked' array for UI-driven notifications rather than computed properties (2026-01-22)
- **Problem solved:** Unlocked achievements need visual distinction (pulsing animation, 'NEW' badge) on display
- **Why this works:** Explicit state (isNew, recentlyUnlocked) survives localStorage reload and provides single source of truth. Computed properties would require re-deriving from timestamps which is fragile.
- **Trade-offs:** Adds state fields but guarantees correct UI even after reload. Must explicitly clear 'isNew' flag to avoid stale badges.