import { test, expect } from '../fixtures';
import { AdminPage }     from '../pages/AdminPage';
import { generateUsername, NEW_USER } from '../data/testData';

test.describe('Admin User Management', () => {
  // Declared at describe scope so afterEach can access the same value
  let newUsername: string;

  test.beforeEach(() => {
    newUsername = generateUsername();
  });

  test.afterEach(async ({ page }) => {
    // Best-effort cleanup — errors silently swallowed so they don't mask the real failure
    try {
      await page.goto('/web/index.php/admin/viewSystemUsers');
      await page.waitForLoadState('networkidle');
      const cleanupPage = new AdminPage(page);
      await cleanupPage.searchByUsername(newUsername);
      const remaining = await cleanupPage.getRecordsCount().catch(() => 0);
      if (remaining > 0) {
        await cleanupPage.deleteFirstUser();
        console.log(`  → Cleanup: removed leftover user "${newUsername}"`);
      }
    } catch {
      // intentionally swallowed
    }
  });

  test('should add a user and verify record count increases, then delete and verify count decreases', async ({
    adminPage,
    addUserPage,
  }) => {
    const baselineCount = await adminPage.getRecordsCount();
    console.log(`Baseline record count: ${baselineCount}`);

    await adminPage.clickAdd();
    await addUserPage.fillAndSave({ ...NEW_USER, username: newUsername });

    const countAfterAdd = await adminPage.getRecordsCount();
    console.log(`Count after add: ${countAfterAdd}`);
    // >= guards against concurrent additions on the shared demo site
    expect(countAfterAdd).toBeGreaterThanOrEqual(baselineCount + 1);

    await adminPage.searchByUsername(newUsername);

    const countAfterSearch = await adminPage.getRecordsCount();
    console.log(`Count after search: ${countAfterSearch}`);
    // A unique generated username must match exactly 1 user
    expect(countAfterSearch).toBe(1);

    await adminPage.deleteFirstUser();

    await adminPage.resetSearch();
    const finalCount = await adminPage.getRecordsCount();
    console.log(`Final record count: ${finalCount}`);
    // Compare against countAfterAdd (not baseline) — immune to concurrent changes
    expect(finalCount).toBe(countAfterAdd - 1);
  });
});
