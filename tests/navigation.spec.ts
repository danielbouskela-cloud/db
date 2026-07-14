import { test, expect } from '@playwright/test';

// Helper to login before tests
async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should navigate to Dashboard', async ({ page }) => {
    await page.click('a[href="/"]');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Olá');
  });

  test('should navigate to Pedidos', async ({ page }) => {
    await page.click('a[href="/pedidos"]');
    await expect(page).toHaveURL('/pedidos');
    await expect(page.locator('h1')).toContainText('Pedidos');
  });

  test('should navigate to Clientes', async ({ page }) => {
    await page.click('a[href="/clientes"]');
    await expect(page).toHaveURL('/clientes');
    await expect(page.locator('h1')).toContainText('Clientes');
  });

  test('should navigate to Vendedores', async ({ page }) => {
    await page.click('a[href="/vendedores"]');
    await expect(page).toHaveURL('/vendedores');
    await expect(page.locator('h1')).toContainText('Vendedores');
  });

  test('should navigate to Produtos', async ({ page }) => {
    await page.click('a[href="/produtos"]');
    await expect(page).toHaveURL('/produtos');
    await expect(page.locator('h1')).toContainText('Produtos');
  });

  test('should navigate to Usuários (admin only)', async ({ page }) => {
    await page.click('a[href="/usuarios"]');
    await expect(page).toHaveURL('/usuarios');
    await expect(page.locator('h1')).toContainText('Usuários');
  });

  test('should navigate to Auditoria', async ({ page }) => {
    await page.click('a[href="/auditoria"]');
    await expect(page).toHaveURL('/auditoria');
    await expect(page.locator('h1')).toContainText('Auditoria');
  });

  test('should collapse and expand sidebar', async ({ page }) => {
    // Check sidebar is expanded by default
    await expect(page.locator('text=Dashboard')).toBeVisible();
    
    // Click collapse button
    await page.click('button[aria-label="Recolher menu"]');
    
    // Text should be hidden
    await expect(page.locator('aside >> text=Dashboard')).not.toBeVisible();
    
    // Click expand button
    await page.click('button[aria-label="Expandir menu"]');
    
    // Text should be visible again
    await expect(page.locator('aside >> text=Dashboard')).toBeVisible();
  });
});

