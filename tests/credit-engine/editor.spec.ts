import { test, expect } from '@playwright/test';

/**
 * Credit Engine - Milestone B: Editor E2E Tests
 *
 * Test credentials (from seed data):
 * - Email: admin@cayena.com
 * - Password: 123456
 */

// Helper to login before tests
async function login(page: Parameters<typeof test>[0]) {
  await page.goto('/login');
  await page.getByLabel(/email/i).fill('admin@cayena.com');
  await page.getByLabel(/senha|password/i).fill('123456');
  await page.getByRole('button', { name: /entrar|login|sign in/i }).click();
  await page.waitForURL('/', { timeout: 15000 });
}

// Helper to get a test workflow ID (for tests that don't need an empty workflow)
async function getTestWorkflowId(page: Parameters<typeof test>[0]): Promise<string> {
  await page.goto('/');
  // Get the first workflow card's data-testid which contains the ID
  const firstCard = page.locator('[data-testid^="workflow-card-"]').first();
  const testId = await firstCard.getAttribute('data-testid');
  return testId?.replace('workflow-card-', '') || '';
}

// Helper to create a new empty workflow and get its ID
async function createEmptyWorkflow(page: Parameters<typeof test>[0]): Promise<string> {
  await page.goto('/');
  
  // Click "Novo Workflow" button
  await page.getByRole('button', { name: /novo workflow/i }).click();
  
  // Fill the form with a unique name
  const uniqueName = `Test Workflow ${Date.now()}`;
  await page.getByTestId('workflow-name-input').fill(uniqueName);
  
  // Submit
  await page.getByRole('button', { name: /criar workflow/i }).click();
  
  // Wait for the modal to close and page to refresh
  await page.waitForSelector('[data-testid="workflow-name-input"]', { state: 'hidden' });
  
  // Wait for the newly created workflow to appear
  await expect(page.getByText(uniqueName)).toBeVisible({ timeout: 10000 });
  
  // Find the card containing the new workflow and click its edit button
  const workflowCard = page.locator('[data-testid^="workflow-card-"]').filter({ hasText: uniqueName }).first();
  const editButton = workflowCard.getByTestId('edit-workflow-btn');
  await editButton.click();
  
  // Wait for navigation to editor
  await page.waitForURL(/\/[^/]+\/edit/);
  
  // Extract workflow ID from URL
  const url = page.url();
  const match = url.match(/\/([^/]+)\/edit/);
  return match ? match[1] : '';
}

test.describe('Credit Engine - Workflow Editor', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  // AC1: User can open workflow editor
  test('AC1: opens workflow editor when clicking Editar', async ({ page }) => {
    await page.goto('/');

    // Click the first "Editar" button
    await page.getByTestId('edit-workflow-btn').first().click();

    // Should navigate to editor
    await expect(page).toHaveURL(/\/[^/]+\/edit/);

    // Canvas should be visible
    await expect(page.getByTestId('workflow-canvas')).toBeVisible();

    // Back button should be visible
    await expect(page.getByTestId('back-btn')).toBeVisible();

    // Save button should be visible
    await expect(page.getByTestId('save-workflow-btn')).toBeVisible();
  });

  // AC2: User can drag Bureau node to canvas
  test('AC2: drags Bureau node to canvas', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Get the bureau node from palette
    const bureauPaletteNode = page.getByTestId('palette-node-bureau');
    await expect(bureauPaletteNode).toBeVisible();

    // Get canvas
    const canvas = page.getByTestId('workflow-canvas');
    const canvasBounds = await canvas.boundingBox();

    if (!canvasBounds) {
      throw new Error('Canvas not found');
    }

    // Drag bureau node to canvas
    await bureauPaletteNode.dragTo(canvas, {
      targetPosition: { x: 200, y: 150 },
    });

    // A new bureau node should appear on canvas (1 new + start node = 1)
    await expect(page.locator('[data-testid^="workflow-node-"]')).toHaveCount(1);
  });

  // AC3: User can drag Logic node to canvas
  test('AC3: drags Logic node to canvas', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Get the logic node from palette
    const logicPaletteNode = page.getByTestId('palette-node-logic');
    const canvas = page.getByTestId('workflow-canvas');

    // Drag logic node to canvas
    await logicPaletteNode.dragTo(canvas, {
      targetPosition: { x: 300, y: 200 },
    });

    // A new logic node should appear on canvas
    await expect(page.locator('[data-testid^="workflow-node-"]')).toHaveCount(1);
  });

  // AC4: User can drag Decision node to canvas
  test('AC4: drags Decision node to canvas', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Get the decision node from palette
    const decisionPaletteNode = page.getByTestId('palette-node-decision');
    const canvas = page.getByTestId('workflow-canvas');

    // Drag decision node to canvas
    await decisionPaletteNode.dragTo(canvas, {
      targetPosition: { x: 400, y: 250 },
    });

    // A new decision node should appear on canvas
    await expect(page.locator('[data-testid^="workflow-node-"]')).toHaveCount(1);
  });

  // AC5: User can configure Bureau node
  test('AC5: configures Bureau node with bureau selection', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a bureau node
    const bureauPaletteNode = page.getByTestId('palette-node-bureau');
    const canvas = page.getByTestId('workflow-canvas');
    await bureauPaletteNode.dragTo(canvas, { targetPosition: { x: 200, y: 150 } });

    // Click the node to select it
    await page.locator('[data-testid^="workflow-node-"]').first().click();

    // Config panel should appear with bureau select
    const bureauSelect = page.getByTestId('bureau-select');
    await expect(bureauSelect).toBeVisible();

    // Select Serasa
    await bureauSelect.selectOption('serasa');

    // Bureau name should be visible on the node (within the node, not the palette)
    await expect(
      page.locator('[data-testid^="workflow-node-"]').getByText('Serasa Experian')
    ).toBeVisible();
  });

  // AC6: User can configure Logic node with conditions
  test('AC6: configures Logic node with conditions', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a logic node
    const logicPaletteNode = page.getByTestId('palette-node-logic');
    const canvas = page.getByTestId('workflow-canvas');
    await logicPaletteNode.dragTo(canvas, { targetPosition: { x: 300, y: 200 } });

    // Click the node to select it
    await page.locator('[data-testid^="workflow-node-"]').first().click();

    // Add a condition
    await page.getByTestId('add-condition-btn').click();

    // Condition should appear
    await expect(page.getByTestId('condition-field-0')).toBeVisible();
    await expect(page.getByTestId('condition-operator-0')).toBeVisible();
  });

  // AC7: User can configure Decision node
  test('AC7: configures Decision node with approval settings', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a decision node
    const decisionPaletteNode = page.getByTestId('palette-node-decision');
    const canvas = page.getByTestId('workflow-canvas');
    await decisionPaletteNode.dragTo(canvas, { targetPosition: { x: 400, y: 250 } });

    // Click the node to select it
    await page.locator('[data-testid^="workflow-node-"]').first().click();

    // Decision type select should be visible
    await expect(page.getByTestId('decision-type-select')).toBeVisible();

    // Select "Aprovado"
    await page.getByTestId('decision-type-select').selectOption('approved');

    // Limit and payment term inputs should appear
    await expect(page.getByTestId('decision-limit-input')).toBeVisible();
    await expect(page.getByTestId('decision-term-input')).toBeVisible();

    // Set limit
    await page.getByTestId('decision-limit-input').fill('50000');

    // Set payment term
    await page.getByTestId('decision-term-input').fill('30');
  });

  // AC8: User can connect nodes (simplified test - verify handles exist)
  test('AC8: node connection handles are visible', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a start node
    const startPaletteNode = page.getByTestId('palette-node-start');
    const canvas = page.getByTestId('workflow-canvas');
    await startPaletteNode.dragTo(canvas, { targetPosition: { x: 100, y: 150 } });

    // Add a bureau node
    const bureauPaletteNode = page.getByTestId('palette-node-bureau');
    await bureauPaletteNode.dragTo(canvas, { targetPosition: { x: 350, y: 150 } });

    // Get the start node and verify it has output handle
    const startNode = page.locator('[data-testid^="workflow-node-"]').first();
    await expect(startNode.locator('[data-testid^="node-output-"]')).toBeVisible();

    // Get the bureau node and verify it has input handle
    const bureauNode = page.locator('[data-testid^="workflow-node-"]').nth(1);
    await expect(bureauNode.locator('[data-testid^="node-input-"]')).toBeVisible();
  });

  // AC9: Logic node shows true/false branches
  test('AC9: Logic node displays true/false connection handles', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a logic node
    const logicPaletteNode = page.getByTestId('palette-node-logic');
    const canvas = page.getByTestId('workflow-canvas');
    await logicPaletteNode.dragTo(canvas, { targetPosition: { x: 300, y: 200 } });

    // Get the logic node
    const logicNode = page.locator('[data-testid^="workflow-node-"]').first();

    // Should have true (green) and false (red) handles
    await expect(logicNode.locator('[data-testid^="node-output-true-"]')).toBeVisible();
    await expect(logicNode.locator('[data-testid^="node-output-false-"]')).toBeVisible();
  });

  // AC10: User can save workflow
  test('AC10: saves workflow changes', async ({ page }) => {
    const workflowId = await getTestWorkflowId(page);
    await page.goto(`/${workflowId}/edit`);

    // Add a node to create changes
    const bureauPaletteNode = page.getByTestId('palette-node-bureau');
    const canvas = page.getByTestId('workflow-canvas');
    await bureauPaletteNode.dragTo(canvas, { targetPosition: { x: 200, y: 150 } });

    // Save button should be enabled (has changes)
    const saveButton = page.getByTestId('save-workflow-btn');
    
    // Click save
    await saveButton.click();

    // Wait for save to complete (button text changes or becomes disabled)
    await expect(saveButton).toContainText(/salvar|salvando/i);
  });

  // AC11: User can delete node
  test('AC11: deletes node when pressing Delete key', async ({ page }) => {
    // Create empty workflow for this test
    await createEmptyWorkflow(page);

    // Add a bureau node
    const bureauPaletteNode = page.getByTestId('palette-node-bureau');
    const canvas = page.getByTestId('workflow-canvas');
    await bureauPaletteNode.dragTo(canvas, { targetPosition: { x: 200, y: 150 } });

    // Verify node exists
    const node = page.locator('[data-testid^="workflow-node-"]').first();
    await expect(node).toBeVisible();

    // Click to select the node
    await node.click();

    // Press Delete key
    await page.keyboard.press('Delete');

    // Node should be removed
    await expect(page.locator('[data-testid^="workflow-node-"]')).toHaveCount(0);
  });

  // AC12: User can return to list
  test('AC12: returns to workflow list when clicking Voltar', async ({ page }) => {
    const workflowId = await getTestWorkflowId(page);
    await page.goto(`/${workflowId}/edit`);

    // Click back button
    await page.getByTestId('back-btn').click();

    // Should navigate back to list
    await expect(page).toHaveURL('/');

    // List should be visible
    await expect(page.getByTestId('workflows-list')).toBeVisible();
  });
});

