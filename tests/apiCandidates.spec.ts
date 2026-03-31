import { test, expect } from '@playwright/test';

/**
 * Bonus — Candidate management via REST API
 *
 * OrangeHRM uses cookie-based session authentication. The cleanest way to
 * obtain a valid session in Playwright is to log in via the real browser,
 * then use `page.request` which automatically shares the page's auth cookies.
 *
 * Steps:
 *  1  Login via browser to obtain authenticated session cookies
 *  2  POST /api/v2/recruitment/candidates  — add a new candidate
 *  3  Verify the candidate was created (HTTP 200/201 + id in body)
 *  4  DELETE /api/v2/recruitment/candidates — delete the candidate
 *  5  Verify deletion (HTTP 200/204)
 */
test.describe('Recruitment Candidates — API', () => {
  test('should add a candidate via API and then delete it', async ({ page }) => {
    // ── Step 1: Authenticate via browser ────────────────────────────────────
    await page.goto('/web/index.php/auth/login');
    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL('**/dashboard/index', { timeout: 30_000 });

    // ── Step 2: Add a candidate via REST API ─────────────────────────────────
    // page.request shares the browser's authenticated session cookies,
    // so no manual token management is needed.
    const addResponse = await page.request.post(
      '/web/index.php/api/v2/recruitment/candidates',
      {
        data: {
          firstName:         'Playwright',
          lastName:          'APITest',
          email:             `api_test_${Date.now()}@playwright.io`,
          dateOfApplication: new Date().toISOString().split('T')[0],
          consentToKeepData: true,
        },
      }
    );

    // ── Step 3: Verify creation ───────────────────────────────────────────────
    expect(
      addResponse.status(),
      `Expected 200/201 when adding candidate, got ${addResponse.status()}`
    ).toBeGreaterThanOrEqual(200);
    expect(addResponse.status()).toBeLessThan(300);

    const addBody = await addResponse.json();
    const candidateId: number = addBody?.data?.id;
    expect(candidateId, 'Response body should include the new candidate id').toBeTruthy();
    console.log(`Created candidate id: ${candidateId}`);

    // ── Step 4-5: Delete the candidate via REST API ───────────────────────────
    const deleteResponse = await page.request.delete(
      '/web/index.php/api/v2/recruitment/candidates',
      {
        data: { ids: [candidateId] },
      }
    );

    expect(
      deleteResponse.status(),
      `Expected 200/204 when deleting candidate, got ${deleteResponse.status()}`
    ).toBeGreaterThanOrEqual(200);
    expect(deleteResponse.status()).toBeLessThan(300);
    console.log(`Deleted candidate id: ${candidateId}`);
  });
});
