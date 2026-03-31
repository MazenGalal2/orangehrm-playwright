# OrangeHRM Playwright Assessment

Playwright + TypeScript automation for the [OrangeHRM demo](https://opensource-demo.orangehrmlive.com/) using the **Page Object Model** pattern.

## Project Structure

```
├── pages/
│   ├── LoginPage.ts       # Login form interactions
│   ├── NavigationPage.ts  # Left sidebar navigation
│   ├── AdminPage.ts       # User list: record count, search, delete
│   └── AddUserPage.ts     # Add System User form
├── tests/
│   ├── userManagement.spec.ts   # Main E2E: add user → verify → delete → verify
│   └── apiCandidates.spec.ts    # Bonus: candidate CRUD via REST API
├── data/
│   └── testData.ts        # Centralised credentials and test data
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Setup

```bash
npm install
npx playwright install chromium
```

## Running Tests

```bash
# All tests
npm test

# Main user management test only
npm run test:user-management

# Bonus API test only
npm run test:api

# Headed mode (watch the browser)
npm run test:headed

# HTML report
npm run report
```

## Test Coverage

### Main Task — `userManagement.spec.ts`

| Step | Action | Assertion |
|------|--------|-----------|
| 1-4 | Login → navigate to Admin Users | Page URL matches `/viewSystemUsers` |
| 5-6 | Fill Add User form → Save | Record count = baseline + 1 |
| 7-8 | Search by username → Delete | Search returns exactly 1 result |
| 9   | Verify deletion | Record count = baseline (back to original) |

### Bonus — `apiCandidates.spec.ts`

| Step | Action | Assertion |
|------|--------|-----------|
| 1 | Authenticate via `/auth/validate` | 200 OK + session cookie |
| 2 | `POST /api/v2/recruitment/candidates` | 200/201 + candidate id in response |
| 3 | `DELETE /api/v2/recruitment/candidates` | 200/204 |

## Design Decisions

- **POM (Page Object Model)** — each page encapsulates its locators and actions; tests only call high-level methods
- **Unique usernames** — `generateUsername()` appends a timestamp suffix to avoid collisions on the shared demo environment
- **Role/label-based locators** — `getByRole`, `getByPlaceholder`, and label-filtered rows used wherever possible for resilience
- **`waitForLoadState('networkidle')`** — used after dynamic operations (search, delete) that trigger XHR requests
