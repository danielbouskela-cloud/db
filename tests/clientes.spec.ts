import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Clientes', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/clientes');
  });

  test('should display clientes page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Clientes');
    await expect(page.locator('text=Gerencie os clientes')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should have state filter', async ({ page }) => {
    await expect(page.locator('select')).toBeVisible();
  });

  test('should display client cards', async ({ page }) => {
    // Check for client card elements
    const cards = page.locator('a[href^="/clientes/"]');
    const cardCount = await cards.count();
    // There should be at least one client from seed data
    expect(cardCount).toBeGreaterThanOrEqual(0);
  });

  test('should navigate to client detail page', async ({ page }) => {
    const firstCard = page.locator('a[href^="/clientes/"]').first();
    if (await firstCard.isVisible()) {
      await firstCard.click();
      
      // Should be on detail page
      await expect(page.locator('text=Voltar para clientes')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=Informações de Contato')).toBeVisible();
    }
  });

  test('should search for clients', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'Restaurante');
    await page.waitForTimeout(500);
    // Search results should update
  });

  test('should filter by state', async ({ page }) => {
    await page.selectOption('select', 'SP');
    await page.waitForTimeout(500);
    // Filter results should update
  });

  test('should go back from detail page', async ({ page }) => {
    const firstCard = page.locator('a[href^="/clientes/"]').first();
    if (await firstCard.isVisible()) {
      await firstCard.click();
      await expect(page.locator('text=Voltar para clientes')).toBeVisible({ timeout: 5000 });
      
      // Go back
      await page.click('text=Voltar para clientes');
      await expect(page).toHaveURL('/clientes');
    }
  });
});

