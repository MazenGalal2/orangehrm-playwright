import { test, expect } from '../fixtures';
import { AdminPage }     from '../pages/AdminPage';
import { generateUsername, NEW_USER } from '../data/testData';

/**
 * User Management — End-to-end test
 *
 * Steps covered:
 *  1  Navigate to OrangeHRM  (handled by fixture)
 *  2  Login with Admin credentials  (handled by fixture)
 *  3  Open Admin > User Management  (handled by fixture)
 *  4  Capture baseline record count
 *  5  Add a new user (fill all required fields)
 *  6  Verify record count increased by 1
 *  7  Search by the new username
 *  8  Delete the new user
 *  9  Verify record count decreased by 1
 *
 * Cleanup:
 *  afterEach navigates back to the users list and deletes the test user if it
 *  still exists — handles cases where the test failed before the delete step.
 */
test.describe('Admin User Management', () => {
  // Declared at describe scope so afterEach can access the same value
  let newUsername: string;

  test.beforeEach(() => {
    // Generate a fresh username for every execution (including retries)
    // so a failed attempt never causes a "username already taken" error.
    newUsername = generateUsername();
  });

  test.afterEach(async ({ page }) => {
    // Best-effort cleanup — silently ignored if anything goes wrong,
    // so cleanup issues never mask the real test failure.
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
      // Intentionally swallowed — cleanup is best-effort
    }
  });

  test('should add a user and verify record count increases, then delete and verify count decreases', async ({
    adminPage,
    addUserPage,
  }) => {
    // ── Step 4: Capture baseline ──────────────────────────────────────────────
    const baselineCount = await adminPage.getRecordsCount();
    console.log(`Baseline record count: ${baselineCount}`);

    // ── Step 5-6: Add user, verify +1 ────────────────────────────────────────
    await adminPage.clickAdd();
    await addUserPage.fillAndSave({ ...NEW_USER, username: newUsername });

    const countAfterAdd = await adminPage.getRecordsCount();
    console.log(`Count after add: ${countAfterAdd}`);
    // >= guards against concurrent additions on the shared demo site
    expect(countAfterAdd).toBeGreaterThanOrEqual(baselineCount + 1);

    // ── Step 7: Search by the new username ────────────────────────────────────
    await adminPage.searchByUsername(newUsername);

    const countAfterSearch = await adminPage.getRecordsCount();
    console.log(`Count after search: ${countAfterSearch}`);
    // A unique generated username must match exactly 1 user
    expect(countAfterSearch).toBe(1);

    // ── Step 8: Delete ────────────────────────────────────────────────────────
    await adminPage.deleteFirstUser();

    // ── Step 9: Reset and verify -1 ───────────────────────────────────────────
    await adminPage.resetSearch();
    const finalCount = await adminPage.getRecordsCount();
    console.log(`Final record count: ${finalCount}`);
    // Compare against countAfterAdd (not baseline) — immune to concurrent changes
    expect(finalCount).toBe(countAfterAdd - 1);
  });
});
