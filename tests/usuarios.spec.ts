import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Usuários', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/usuarios');
  });

  test('should display usuarios page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Usuários');
    await expect(page.locator('text=Gerencie os usuários')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should display role stats', async ({ page }) => {
    // Wait for stats to load
    await page.waitForTimeout(1000);
    // Check for the stats cards containing role counts
    await expect(page.locator('text=Admins ativos')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Analistas ativos')).toBeVisible();
    await expect(page.locator('text=Operadors ativos')).toBeVisible();
  });

  test('should display users table', async ({ page }) => {
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 });
    // Check table headers
    const headers = page.locator('thead th');
    await expect(headers).toHaveCount(4, { timeout: 5000 });
  });

  test('should show current user indicator', async ({ page }) => {
    await expect(page.locator('text=(você)')).toBeVisible();
  });

  test('should search for users', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'admin');
    await page.waitForTimeout(500);
  });
});

