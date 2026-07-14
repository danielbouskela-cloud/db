import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Auditoria', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/auditoria');
  });

  test('should display auditoria page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Auditoria');
    await expect(page.locator('text=Histórico completo')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.locator('input[placeholder*="Buscar"]')).toBeVisible();
  });

  test('should have entity filter', async ({ page }) => {
    await expect(page.locator('button:has-text("Entidade")')).toBeVisible();
  });

  test('should have action filter', async ({ page }) => {
    await expect(page.locator('button:has-text("Ação")')).toBeVisible();
  });

  test('should display entity stats', async ({ page }) => {
    // The stats show entity counts - look for the stat cards
    await expect(page.locator('button:has-text("Pedido")')).toBeVisible();
    await expect(page.locator('button:has-text("Cliente")')).toBeVisible();
    await expect(page.locator('button:has-text("Vendedor")')).toBeVisible();
    await expect(page.locator('button:has-text("Produto")')).toBeVisible();
    await expect(page.locator('button:has-text("Usuário")')).toBeVisible();
  });

  test('should display timeline', async ({ page }) => {
    await expect(page.locator('text=Linha do tempo')).toBeVisible();
  });

  test('should filter by entity type', async ({ page }) => {
    // Click on the entity filter dropdown
    const entityBtn = page.locator('button:has-text("Entidade")').first();
    await entityBtn.click();
    await page.locator('[role="menuitem"]:has-text("Pedido")').click();
    await page.waitForTimeout(500);
  });

  test('should filter by action type', async ({ page }) => {
    await page.click('button:has-text("Ação")');
    await page.click('text=Criação');
    await page.waitForTimeout(500);
  });

  test('should search audit logs', async ({ page }) => {
    await page.fill('input[placeholder*="Buscar"]', 'admin');
    await page.waitForTimeout(500);
  });

  test('should click on entity stat to filter', async ({ page }) => {
    // Click on Pedido stat card
    await page.click('button:has-text("Pedido")');
    await page.waitForTimeout(500);
    
    // Click again to clear filter
    await page.click('button:has-text("Pedido")');
    await page.waitForTimeout(500);
  });
});

