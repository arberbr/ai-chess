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

#### [Gotcha] Playwright tests failed initially because getByRole('heading', { name: 'Chess AI' }) couldn't find the element - needed to switch to getByText('Chess AI') with explicit timeout and text locators instead of role-based queries (2026-01-22)
- **Situation:** End-to-end testing of newly created FEN import feature with Playwright
- **Root cause:** Role-based selectors are stricter and depend on proper semantic HTML and ARIA attributes. Text locators are more resilient for finding elements that exist but may take time to render. Dev server startup latency required explicit timeout handling.
- **How to avoid:** Text locators are more fragile to content changes (if 'Chess AI' text changes, test breaks), but more reliable for initial load detection. Role-based selectors are more maintainable long-term but require proper ARIA setup.

### Created 11 Playwright E2E tests covering modal functionality, FEN validation, presets, saved positions, and game start, then deleted test file after verification - treating tests as throwaway verification rather than permanent test suite (2026-01-22)
- **Context:** Need to verify a new complex feature works correctly across entire flow
- **Why:** For feature verification/sign-off, E2E tests validated the entire implementation end-to-end quickly. Deleting after verification keeps the repo clean (no test debt for manual feature work). The feature is relatively stable at this point - permanent test suite would be added in a separate testing phase.
- **Rejected:** Could have kept tests in codebase (but they're not CI/CD integrated), could have written unit tests instead (slower feedback loop for end-to-end validation)
- **Trade-offs:** E2E tests caught integration issues quickly but don't serve as regression test safety net. Permanent test suite would require CI/CD setup and maintenance.
- **Breaking if changed:** Without these tests, regressions in FEN import flow won't be caught automatically. This is acceptable for a feature just completed, but would be problematic long-term in active development.

#### [Gotcha] Playwright baseURL config not being picked up - had to use full URL (http://localhost:5173) instead of relative path ('/') (2026-01-22)
- **Situation:** E2E tests failed with 'invalid URL' error when using relative paths in test.goto()
- **Root cause:** Playwright's baseURL from playwright.config.ts wasn't being resolved in test execution context
- **How to avoid:** Full URL is more explicit and reliable but less DRY if URL changes

#### [Gotcha] getByText() matches multiple elements - required exact: true flag for precise matching (2026-01-22)
- **Situation:** 'Step Mode' text appeared in multiple places (button, badge), causing ambiguous selector
- **Root cause:** Playwright getByText() does substring matching by default, needed exact match for single element
- **How to avoid:** exact: true is more brittle to text changes but prevents false positive test passes

#### [Gotcha] Test discovered that 'Play vs AI' button text was actually 'Human vs AI' - regex matching too loose (2026-01-22)
- **Situation:** Test failed because button name regex didn't match actual component text
- **Root cause:** Copy-paste assumption about button labels; didn't verify against actual GameSetup component
- **How to avoid:** Exact text matching makes tests more brittle to label changes but catches mismatches earlier

#### [Gotcha] Strict mode selector violations required exact matchers and testId specifications instead of text content (2026-01-22)
- **Situation:** Playwright tests initially failed with multiple elements matching text like 'of', 'Victory', causing ambiguity
- **Root cause:** Text selectors match across entire page DOM including hidden/off-screen elements. Exact matchers (exact: true, regex patterns) or testId attributes ensure single match. Page has repeated text patterns.
- **How to avoid:** testId requires HTML instrumentation but guarantees selector uniqueness. Regex patterns like /achievements unlocked/ are fragile to text changes.

#### [Gotcha] Test data attributes named per color (white-personality-*, black-personality-*) vs generic names in Human vs AI mode (2026-01-22)
- **Situation:** AI vs AI mode needed to distinguish personalities for two independent players; Human vs AI needed simpler selectors
- **Root cause:** Mirrors the actual UI implementation; makes selectors unambiguous when two personality sections exist
- **How to avoid:** Test selectors are more verbose but accurately reflect implementation; easier to test but requires different selector strategies per mode