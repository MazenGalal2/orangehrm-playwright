import { Page, Locator, expect } from '@playwright/test';

export class AdminPage {
  private readonly addButton: Locator;
  private readonly searchButton: Locator;
  private readonly resetButton: Locator;
  private readonly recordsFoundText: Locator;
  private readonly searchUsernameInput: Locator;

  constructor(private readonly page: Page) {
    this.addButton    = page.getByRole('button', { name: 'Add' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton  = page.getByRole('button', { name: 'Reset' });

    // OrangeHRM uses "(N) Records Found" for N>1 and "(1) Record Found" for N=1.
    // The regex handles both singular and plural forms.
    this.recordsFoundText = page.locator('span.oxd-text').filter({
      hasText: /Records? Found/,
    });

    this.searchUsernameInput = page
      .locator('.oxd-grid-item')
      .filter({ has: page.locator('label', { hasText: 'Username' }) })
      .locator('input');
  }

  async getRecordsCount(): Promise<number> {
    await expect(this.recordsFoundText).toBeVisible({ timeout: 15_000 });
    const text = await this.recordsFoundText.textContent();
    const match = text?.match(/\((\d+)\)/);
    if (!match) {
      throw new Error(`Could not parse record count from: "${text}"`);
    }
    return parseInt(match[1], 10);
  }

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.page.waitForURL('**/admin/saveSystemUser', { timeout: 15_000 });
  }

  async searchByUsername(username: string): Promise<void> {
    await this.searchUsernameInput.clear();
    await this.searchUsernameInput.fill(username);

    // Start listening BEFORE clicking to avoid missing a fast response
    const responsePromise = this.page.waitForResponse(
      (r) => r.url().includes('/api/v2/admin/users') && r.status() === 200
    );
    await this.searchButton.click();
    await responsePromise;
    await this.page.waitForLoadState('domcontentloaded');
  }

  async resetSearch(): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (r) => r.url().includes('/api/v2/admin/users') && r.status() === 200
    );
    await this.resetButton.click();
    await responsePromise;
    await this.page.waitForLoadState('domcontentloaded');
  }

  async deleteFirstUser(): Promise<void> {
    const deleteIcon = this.page
      .locator('.oxd-table-body .oxd-table-row')
      .first()
      .locator('button')
      .filter({ has: this.page.locator('i.bi-trash') });

    await deleteIcon.click();

    const confirmButton = this.page.getByRole('button', { name: 'Yes, Delete' });
    await expect(confirmButton).toBeVisible({ timeout: 10_000 });

    const deleteResponsePromise = this.page.waitForResponse(
      (r) => r.url().includes('/api/v2/admin/users') && r.status() === 200
    );
    await confirmButton.click();
    await deleteResponsePromise;
    await this.page.waitForLoadState('domcontentloaded');
  }

  async waitForRecordsCount(expected: number): Promise<void> {
    await expect(this.recordsFoundText).toContainText(`(${expected})`, {
      timeout: 20_000,
    });
  }
}
