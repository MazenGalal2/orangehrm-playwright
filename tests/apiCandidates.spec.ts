import { test, expect } from '../fixtures';

/**
 * Bonus — Candidate management via REST API
 *
 * The `authenticatedPage` fixture handles login, so the test body focuses
 * purely on the API interactions. `page.request` shares the browser's
 * authenticated session cookies — no manual token management needed.
 *
 * Steps:
 *  1  Login via browser (fixture)
 *  2  POST /api/v2/recruitment/candidates  — add a new candidate
 *  3  Verify 200/201 + candidate id in response body
 *  4  DELETE /api/v2/recruitment/candidates — delete the candidate
 *  5  Verify 200/204
 */
test.describe('Recruitment Candidates — API', () => {
  test('should add a candidate via API and then delete it', async ({
    authenticatedPage,
  }) => {
    // ── Step 2: Add candidate ─────────────────────────────────────────────────
    const addResponse = await authenticatedPage.request.post(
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

    // ── Steps 4-5: Delete candidate ───────────────────────────────────────────
    const deleteResponse = await authenticatedPage.request.delete(
      '/web/index.php/api/v2/recruitment/candidates',
      { data: { ids: [candidateId] } }
    );

    expect(
      deleteResponse.status(),
      `Expected 200/204 when deleting candidate, got ${deleteResponse.status()}`
    ).toBeGreaterThanOrEqual(200);
    expect(deleteResponse.status()).toBeLessThan(300);
    console.log(`Deleted candidate id: ${candidateId}`);
  });
});
