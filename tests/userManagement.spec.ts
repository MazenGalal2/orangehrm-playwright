import { test, expect } from '@playwright/test';
import { LoginPage }      from '../pages/LoginPage';
import { NavigationPage } from '../pages/NavigationPage';
import { AdminPage }      from '../pages/AdminPage';
import { AddUserPage }    from '../pages/AddUserPage';
import { CREDENTIALS, NEW_USER, generateUsername } from '../data/testData';

/**
 * User Management — End-to-end test
 *
 * Steps covered:
 *  1  Navigate to OrangeHRM
 *  2  Login with Admin credentials
 *  3  Open Admin > User Management
 *  4  Capture baseline record count
 *  5  Add a new user (fill all required fields)
 *  6  Verify record count increased by 1
 *  7  Search by the new username
 *  8  Delete the new user
 *  9  Verify record count decreased by 1
 *
 * NOTE: This test runs against a shared public demo site. Assertions are
 * written relatively (e.g. countAfterAdd - 1) so that concurrent activity
 * from other users does not cause false failures.
 */
test.describe('Admin User Management', () => {
  let loginPage: LoginPage;
  let navPage: NavigationPage;
  let adminPage: AdminPage;
  let addUserPage: AddUserPage;

  // Unique username generated fresh for every test execution
  let newUsername: string;

  test.beforeEach(async ({ page }) => {
    loginPage    = new LoginPage(page);
    navPage      = new NavigationPage(page);
    adminPage    = new AdminPage(page);
    addUserPage  = new AddUserPage(page);
    // Generate inside beforeEach so retries get a different username,
    // avoiding "username already taken" errors on the second attempt.
    newUsername  = generateUsername();
  });

  test('should add a user and verify record count increases, then delete and verify count decreases', async () => {
    // ── Step 1-4: Navigate, login, open Admin Users, capture baseline ─────────
    await loginPage.navigate();
    await loginPage.login(CREDENTIALS.username, CREDENTIALS.password);
    await navPage.goToAdmin();

    const baselineCount = await adminPage.getRecordsCount();
    console.log(`Baseline record count: ${baselineCount}`);

    // ── Step 5-6: Add new user, verify count +1 ───────────────────────────────
    await adminPage.clickAdd();
    await addUserPage.fillAndSave({ ...NEW_USER, username: newUsername });

    const countAfterAdd = await adminPage.getRecordsCount();
    console.log(`Count after add: ${countAfterAdd}`);
    // Use >= to handle the shared demo site where other users may also add records
    // between our baseline capture and our add. The key invariant is: we added 1.
    expect(countAfterAdd).toBeGreaterThanOrEqual(baselineCount + 1);

    // ── Step 7: Search by the new username ────────────────────────────────────
    await adminPage.searchByUsername(newUsername);

    const countAfterSearch = await adminPage.getRecordsCount();
    console.log(`Count after search: ${countAfterSearch}`);
    // A unique generated username must match exactly 1 user
    expect(countAfterSearch).toBe(1);

    // ── Step 8: Delete the new user ───────────────────────────────────────────
    await adminPage.deleteFirstUser();

    // ── Step 9: Reset search and verify count decreased by 1 ─────────────────
    await adminPage.resetSearch();
    const finalCount = await adminPage.getRecordsCount();
    console.log(`Final record count: ${finalCount}`);
    // Use countAfterAdd as reference (not baselineCount) to stay immune to
    // concurrent changes from other sessions on the shared demo environment.
    expect(finalCount).toBe(countAfterAdd - 1);
  });
});
