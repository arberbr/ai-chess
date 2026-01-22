---
tags: [gotcha, mistake, edge-case, bug, warning]
summary: Mistakes and edge cases to avoid
relevantTo: [error, bug, fix, issue, problem]
importance: 0.9
relatedFiles: []
usageStats:
  loaded: 32
  referenced: 12
  successfulFeatures: 12
---
# Gotchas

Mistakes and edge cases to avoid. These are lessons learned from past issues.

---



#### [Gotcha] File system access in Playwright tests requires reading from `download.path()` which is temporary and only valid during test execution - files must be read immediately (2026-01-22)
- **Situation:** Validating PGN file content created by browser download
- **Root cause:** Playwright manages temporary download directories that are cleaned up after test completion; download.path() gives browser-specific temp location that's ephemeral
- **How to avoid:** Must read file immediately while in test context, but provides reliable cross-platform file access for validation