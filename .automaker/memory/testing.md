---
tags: [testing]
summary: testing implementation decisions and patterns
relevantTo: [testing]
importance: 0.7
relatedFiles: []
usageStats:
  loaded: 0
  referenced: 0
  successfulFeatures: 0
---
# testing

#### [Gotcha] Playwright download testing requires explicit waitForEvent('download') setup BEFORE clicking the trigger button, not after. The download event must be anticipated. (2026-01-22)
- **Situation:** Testing PGN file downloads in browser automation where file handling is asynchronous and event-driven
- **Root cause:** Browser download events are fire-and-forget - if you don't have a listener registered before the download starts, the event is lost and the promise never resolves, causing test timeout
- **How to avoid:** Promise-based pattern requires careful ordering of setup, but provides reliable download verification without polling or timeout hacks

#### [Pattern] Comprehensive test coverage validates both UI integration (button visibility, click behavior) AND data correctness (PGN format structure, headers, move notation) in same test suite (2026-01-22)
- **Problem solved:** Export feature combines UI interaction with format specification compliance - both must work for feature to be valuable
- **Why this works:** PGN format has strict requirements (regex-validated headers, move notation rules) - UI tests alone miss format errors; format tests alone miss integration issues. Together they prevent silent data corruption
- **Trade-offs:** E2E tests are slower but catch integration issues; format validation in same test confirms file content matches specification