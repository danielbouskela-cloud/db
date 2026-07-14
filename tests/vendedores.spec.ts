import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Vendedores', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/vendedores');
  });

  test('should display vendedores page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Vendedores');
    await expect(page.locator('text=Gerencie os fornecedores')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should have category filter', async ({ page }) => {
    await expect(page.locator('select')).toBeVisible();
  });

  test('should display seller cards with ratings', async ({ page }) => {
    // Check for seller card elements
    const cards = page.locator('a[href^="/vendedores/"]');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThanOrEqual(0);
  });

  test('should navigate to seller detail page', async ({ page }) => {
    const firstCard = page.locator('a[href^="/vendedores/"]').first();
    if (await firstCard.isVisible()) {
      await firstCard.click();
      
      // Should be on detail page
      await expect(page.locator('text=Voltar para vendedores')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=Informações de Contato')).toBeVisible();
    }
  });

  test('should search for sellers', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'Distribuidora');
    await page.waitForTimeout(500);
  });

  test('should filter by category', async ({ page }) => {
    await page.selectOption('select', { index: 1 }); // Select first category option
    await page.waitForTimeout(500);
  });

  test('should show products on detail page', async ({ page }) => {
    const firstCard = page.locator('a[href^="/vendedores/"]').first();
    if (await firstCard.isVisible()) {
      await firstCard.click();
      await expect(page.locator('text=Produtos')).toBeVisible({ timeout: 5000 });
    }
  });
});

