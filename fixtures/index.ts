import { test as base, expect } from '@playwright/test';
import { LoginPage }      from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { AdminPage }      from '../pages/AdminPage';
import { AddUserPage }    from '../pages/AddUserPage';
import { CREDENTIALS }    from '../data/testData';
import type { Page }      from '@playwright/test';

/**
 * Custom fixture types exposed to tests.
 *
 * Dependency chain:
 *   page (Playwright built-in)
 *     └─ authenticatedPage  ← handles login once
 *           ├─ adminPage    ← navigates to Admin > Users + wraps AdminPage POM
 *           └─ addUserPage  ← wraps AddUserPage POM (no extra navigation)
 *
 * Because all three fixtures use the same underlying `page` instance,
 * login happens exactly once per test — no duplication.
 */
type AppFixtures = {
  authenticatedPage: Page;
  adminPage: AdminPage;
  addUserPage: AddUserPage;
};

export const test = base.extend<AppFixtures>({
  /** Logs in and returns the authenticated page. */
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(CREDENTIALS.username, CREDENTIALS.password);
    await use(page);
  },

  /**
   * Navigates to Admin > User Management after login and provides
   * the AdminPage POM ready for interaction.
   */
  adminPage: async ({ authenticatedPage }, use) => {
    const navPage = new NavigationPage(authenticatedPage);
    await navPage.goToAdmin();
    await use(new AdminPage(authenticatedPage));
  },

  /**
   * Provides the AddUserPage POM. Navigation to the Add form happens
   * mid-test (via adminPage.clickAdd()), so no extra setup is needed here.
   */
  addUserPage: async ({ authenticatedPage }, use) => {
    await use(new AddUserPage(authenticatedPage));
  },
});

export { expect } from '@playwright/test';
