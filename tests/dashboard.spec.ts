import { test, expect } from '@playwright/test';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'admin@cayena.com');
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should display KPI cards', async ({ page }) => {
    // Check for KPI labels
    await expect(page.locator('text=Total de Pedidos')).toBeVisible();
    await expect(page.locator('text=Pendentes')).toBeVisible();
    await expect(page.locator('text=Em Transporte')).toBeVisible();
    await expect(page.locator('text=Entregues')).toBeVisible();
  });

  test('should display recent orders section', async ({ page }) => {
    await expect(page.locator('text=Pedidos Recentes')).toBeVisible();
    await expect(page.locator('text=Ver todos')).toBeVisible();
  });

  test('should display quick access links', async ({ page }) => {
    await expect(page.locator('h2:has-text("Acesso Rápido")')).toBeVisible();
    // Check for quick access links in sidebar (first match is the sidebar link)
    await expect(page.locator('aside a[href="/clientes"]')).toBeVisible();
    await expect(page.locator('aside a[href="/vendedores"]')).toBeVisible();
    await expect(page.locator('aside a[href="/produtos"]')).toBeVisible();
  });

  test('should display alerts section', async ({ page }) => {
    await expect(page.locator('text=Alertas')).toBeVisible();
  });

  test('should navigate to pedidos from "Ver todos" link', async ({ page }) => {
    await page.click('text=Ver todos');
    await expect(page).toHaveURL('/pedidos');
  });

  test('should navigate to clientes from quick access', async ({ page }) => {
    // Click on Clientes in sidebar
    await page.click('a[href="/clientes"]');
    await expect(page).toHaveURL('/clientes');
  });
});

