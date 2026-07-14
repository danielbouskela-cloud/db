import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Produtos', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/produtos');
  });

  test('should display produtos page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Produtos');
    await expect(page.locator('text=Gerencie o catálogo')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should have category filter', async ({ page }) => {
    const categorySelect = page.locator('select').first();
    await expect(categorySelect).toBeVisible();
  });

  test('should have seller filter', async ({ page }) => {
    const sellerSelect = page.locator('select').nth(1);
    await expect(sellerSelect).toBeVisible();
  });

  test('should display products table', async ({ page }) => {
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('th:has-text("Produto")')).toBeVisible();
    await expect(page.locator('th:has-text("SKU")')).toBeVisible();
    await expect(page.locator('th:has-text("Preço")')).toBeVisible();
    await expect(page.locator('th:has-text("Estoque")')).toBeVisible();
  });

  test('should search for products', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'Arroz');
    await page.waitForTimeout(500);
  });

  test('should filter by category', async ({ page }) => {
    const categorySelect = page.locator('select').first();
    await categorySelect.selectOption({ index: 1 });
    await page.waitForTimeout(500);
  });

  test('should filter by seller', async ({ page }) => {
    const sellerSelect = page.locator('select').nth(1);
    await sellerSelect.selectOption({ index: 1 });
    await page.waitForTimeout(500);
  });
});

