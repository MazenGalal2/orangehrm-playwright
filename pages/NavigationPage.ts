import { Page, Locator } from '@playwright/test';

/**
 * NavigationPage — handles the left sidebar navigation menu.
 */
export class NavigationPage {
  private readonly adminMenuItem: Locator;

  constructor(private readonly page: Page) {
    // Sidebar: each item is an <a class="oxd-main-menu-item"> containing a
    // <span class="oxd-main-menu-item-label"> with the menu text.
    this.adminMenuItem = page
      .locator('a.oxd-main-menu-item')
      .filter({ has: page.locator('span', { hasText: 'Admin' }) });
  }

  async goToAdmin(): Promise<void> {
    await this.adminMenuItem.click();
    await this.page.waitForURL('**/admin/viewSystemUsers', { timeout: 20_000 });
    await this.page.waitForLoadState('networkidle');
  }
}
