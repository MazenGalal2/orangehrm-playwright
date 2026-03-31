import { test as base, expect } from '@playwright/test';
import { LoginPage }      from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { AdminPage }      from '../pages/AdminPage';
import { AddUserPage }    from '../pages/AddUserPage';
import { CREDENTIALS }    from '../data/testData';
import type { Page }      from '@playwright/test';

// Dependency chain: page → authenticatedPage (login once) → adminPage / addUserPage
// All fixtures share the same `page` instance so login happens exactly once per test.
type AppFixtures = {
  authenticatedPage: Page;
  adminPage: AdminPage;
  addUserPage: AddUserPage;
};

export const test = base.extend<AppFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(CREDENTIALS.username, CREDENTIALS.password);
    await use(page);
  },

  adminPage: async ({ authenticatedPage }, use) => {
    const navPage = new NavigationPage(authenticatedPage);
    await navPage.goToAdmin();
    await use(new AdminPage(authenticatedPage));
  },

  // Navigation to the Add form happens mid-test via adminPage.clickAdd()
  addUserPage: async ({ authenticatedPage }, use) => {
    await use(new AddUserPage(authenticatedPage));
  },
});

export { expect } from '@playwright/test';
