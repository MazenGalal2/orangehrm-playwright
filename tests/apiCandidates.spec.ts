import { test, expect } from '../fixtures';

// page.request shares the browser's authenticated session cookies — no manual token management needed.
test.describe('Recruitment Candidates — API', () => {
  test('should add a candidate via API and then delete it', async ({
    authenticatedPage,
  }) => {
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

    expect(
      addResponse.status(),
      `Expected 200/201 when adding candidate, got ${addResponse.status()}`
    ).toBeGreaterThanOrEqual(200);
    expect(addResponse.status()).toBeLessThan(300);

    const addBody = await addResponse.json();
    const candidateId: number = addBody?.data?.id;
    expect(candidateId, 'Response body should include the new candidate id').toBeTruthy();
    console.log(`Created candidate id: ${candidateId}`);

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
