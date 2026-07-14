import { test, expect } from '@playwright/test';

// Mock Supabase API responses to avoid needing real credentials
test.beforeEach(async ({ page }) => {
  // Mock any Supabase REST API calls
  await page.route('**/rest/v1/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  // Mock Supabase Auth API calls
  await page.route('**/auth/v1/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ user: null, session: null }),
    });
  });
});

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');

  // Check that the page loads with the expected title
  await expect(page).toHaveTitle(/Vibe Coding Template/);
});

test('homepage has semantic main element', async ({ page }) => {
  await page.goto('/');

  // Verify the main element exists (accessibility requirement)
  const main = page.locator('main');
  await expect(main).toBeVisible();
});
