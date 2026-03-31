/**
 * Centralised test data.
 * Usernames are randomised to avoid collisions on the shared demo environment.
 */

export const CREDENTIALS = {
  username: 'Admin',
  password: 'admin123',
} as const;

/** Generate a unique username for each test run */
export function generateUsername(): string {
  const suffix = Date.now().toString().slice(-6);
  return `playwright_user_${suffix}`;
}

export const NEW_USER = {
  userRole:     'ESS' as const,
  // Single character so autocomplete always returns results on any demo data set
  employeeName: 'a',
  status:       'Enabled' as const,
  password:     'Test@1234',
};
