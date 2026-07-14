import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Pedidos', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/pedidos');
  });

  test('should display pedidos page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Pedidos');
    await expect(page.locator('text=Gerencie e acompanhe')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should have filter dropdowns', async ({ page }) => {
    await expect(page.locator('button:has-text("Status")')).toBeVisible();
    await expect(page.locator('button:has-text("Responsável")')).toBeVisible();
  });

  test('should toggle between list and kanban views', async ({ page }) => {
    // Default is list view
    await expect(page.locator('table')).toBeVisible({ timeout: 10000 });
    
    // Switch to kanban
    await page.click('button:has-text("Kanban")');
    // Kanban columns should appear
    await expect(page.locator('[class*="w-72"]').first()).toBeVisible({ timeout: 5000 });
    
    // Switch back to list
    await page.click('button:has-text("Lista")');
    await expect(page.locator('table')).toBeVisible({ timeout: 5000 });
  });

  test('should filter by status', async ({ page }) => {
    const statusBtn = page.locator('button:has-text("Status")').first();
    await statusBtn.click();
    await page.locator('[role="menuitem"]:has-text("Entregue")').click();
    // After filtering, should show orders or empty state
    await page.waitForTimeout(500);
  });

  test('should search for orders', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'PED');
    await page.waitForTimeout(500);
    // Search results should update
  });

  test('should open order detail modal from list view', async ({ page }) => {
    // Click on first order row if exists
    const firstRow = page.locator('tbody tr').first();
    if (await firstRow.isVisible()) {
      await firstRow.click();
      
      // Modal should open
      await expect(page.locator('text=Copiar link')).toBeVisible({ timeout: 5000 });
      
      // Close modal
      await page.click('button:has-text("Fechar")');
    }
  });

  test('should open order detail modal via deep link', async ({ page }) => {
    // First get an order ID from the list
    const firstRow = page.locator('tbody tr').first();
    if (await firstRow.isVisible({ timeout: 5000 })) {
      await firstRow.click();
      
      // Wait for modal to open
      await expect(page.locator('text=Copiar link')).toBeVisible({ timeout: 5000 });
      
      // Get the URL with order param
      const url = page.url();
      expect(url).toContain('order=');
      
      // Close modal
      await page.click('button:has-text("Fechar")');
      
      // Navigate directly to the deep link
      await page.goto(url);
      
      // Modal should be open
      await expect(page.locator('text=Copiar link')).toBeVisible({ timeout: 5000 });
    }
  });

  test('should copy order link', async ({ page }) => {
    const firstRow = page.locator('tbody tr').first();
    if (await firstRow.isVisible()) {
      await firstRow.click();
      await expect(page.locator('text=Copiar link')).toBeVisible({ timeout: 5000 });
      
      // Click copy link
      await page.click('button:has-text("Copiar link")');
      
      // Should show "Copiado!"
      await expect(page.locator('text=Copiado!')).toBeVisible();
    }
  });
});

