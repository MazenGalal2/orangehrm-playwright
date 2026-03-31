import { Page, Locator, expect } from '@playwright/test';

export interface NewUserData {
  userRole: 'Admin' | 'ESS';
  employeeName: string;
  status: 'Enabled' | 'Disabled';
  username: string;
  password: string;
}

// OrangeHRM form layout (each .oxd-grid-item holds one label + one input):
//   [User Role*]       [Employee Name*]
//   [Status*]          [Username*]
//   [Password*]        [Confirm Password*]
// We scope every locator to the specific .oxd-grid-item that contains
// the matching label — this avoids strict-mode violations when multiple
// selects/inputs share the same container.
export class AddUserPage {
  private readonly saveButton: Locator;

  constructor(private readonly page: Page) {
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  private fieldCell(labelText: string | RegExp): Locator {
    return this.page
      .locator('.oxd-grid-item')
      .filter({ has: this.page.locator('label', { hasText: labelText }) });
  }

  private async selectDropdown(labelText: string, optionText: string): Promise<void> {
    const cell = this.fieldCell(labelText);
    await cell.locator('.oxd-select-text').click();
    await this.page
      .locator('.oxd-select-dropdown')
      .getByRole('option', { name: optionText })
      .click();
  }

  private async fillAutocomplete(_labelText: string, value: string): Promise<void> {
    // Locate by placeholder — OrangeHRM uses "Type for hints..." for all autocompletes
    const input = this.page.getByPlaceholder('Type for hints...');
    await input.click();
    await input.pressSequentially(value, { delay: 100 });

    // Filter out the "Searching...." loading placeholder using hasNotText — this checks
    // the option element's OWN text content (hasNot only checks descendants, not self).
    const realOption = this.page
      .locator('[role="option"]')
      .filter({ hasNotText: 'Searching' })
      .first();

    await realOption.waitFor({ state: 'visible', timeout: 20_000 });

    const selectedText = await realOption.textContent();
    console.log(`  → Autocomplete selected: "${selectedText?.trim()}"`);

    await realOption.click();

    // Wait for Vue to update the input value from search text to the selected name
    // — deterministic alternative to waitForTimeout.
    await expect(input).not.toHaveValue(value, { timeout: 5_000 });
  }

  async fillAndSave(data: NewUserData): Promise<void> {
    await this.selectDropdown('User Role', data.userRole);
    await this.fillAutocomplete('Employee Name', data.employeeName);
    await this.selectDropdown('Status', data.status);

    await this.fieldCell('Username').locator('input.oxd-input').fill(data.username);

    // Password — use /^Password/ so it matches "Password *" but NOT "Confirm Password *"
    await this.fieldCell(/^Password/).locator('input[type="password"]').fill(data.password);

    await this.fieldCell('Confirm Password').locator('input[type="password"]').fill(data.password);

    await this.saveButton.click();
    await this.page.waitForURL('**/admin/viewSystemUsers', { timeout: 20_000 });
    await this.page.waitForLoadState('networkidle');
  }
}
