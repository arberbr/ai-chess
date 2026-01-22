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