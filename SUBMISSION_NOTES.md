# Submission Notes

## Assumptions I made

- I assumed authentication should be handled using a persisted browser session instead of automating the login flow, as suggested in the exercise instructions.

The session file was generated using:

```bash
npx playwright codegen https://github.com --save-storage=github-storage.json
```

- I assumed the repository provided for testing supports Issues and that the GitHub UI language is set to English to ensure semantic locators work reliably.

- I assumed the repository provided for testing supports Issues and that the GitHub UI language is set to English to ensure semantic locators work reliably.


## Tradeoffs I chose

- I prioritized API-based assertions (_getIssueData, _getIssueComments) over UI assertions to improve test reliability and align with the exercise requirements.

- I avoided introducing a Page Object Model to respect the constraint of keeping tests flat and simple.

- I implemented network synchronization using:  

```bash
Promise.all([waitForResponse, action])
```

instead of fallback timing strategies like waitForTimeout, to prevent race conditions.

- I used semantic Playwright locators (getByRole, getByTestId) rather than CSS selectors for better maintainability.

- I limited test setup complexity by reusing the persisted authentication session rather than implementing a full login automation flow.


## What I would improve

- Add a cleanup routine that closes all issues created during the test run instead of only cleaning up per-test issues.

- Improve response filtering logic for GitHub UI actions that rely on GraphQL requests to make waitForResponse conditions more precise.

- Add stronger validation on returned API payload structure (for example verifying comment IDs and timestamps).

- Introduce helper utilities for extracting issue numbers directly from UI navigation responses when created through the interface.