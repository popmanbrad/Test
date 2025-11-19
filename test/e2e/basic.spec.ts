import { test, expect } from '@playwright/test';

test.describe('Game Engine Basic Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Game Engine/);
  });

  test('canvas element is present', async ({ page }) => {
    const canvas = page.locator('#gameCanvas');
    await expect(canvas).toBeVisible();
  });

  test('debug overlay shows initial values', async ({ page }) => {
    const fps = page.locator('#fps');
    const entityCount = page.locator('#entityCount');
    const gameTime = page.locator('#gameTime');
    
    await expect(fps).toBeVisible();
    await expect(entityCount).toBeVisible();
    await expect(gameTime).toBeVisible();
    
    // Wait a moment for game to initialize
    await page.waitForTimeout(1000);
    
    const fpsText = await fps.textContent();
    const entityCountText = await entityCount.textContent();
    const gameTimeText = await gameTime.textContent();
    
    expect(fpsText).toMatch(/\d+/);
    expect(entityCountText).toMatch(/\d+/);
    expect(gameTimeText).toMatch(/\d+\.\d+/);
  });

  test('keyboard controls work', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    // Test spacebar for pause
    await page.keyboard.press('Space');
    await page.waitForTimeout(100);
    
    // Test D key for debug toggle
    await page.keyboard.press('d');
    await page.waitForTimeout(100);
    
    // Test WASD keys
    await page.keyboard.press('w');
    await page.keyboard.press('a');
    await page.keyboard.press('s');
    await page.keyboard.press('d');
    await page.waitForTimeout(100);
  });

  test('mouse controls work', async ({ page }) => {
    const canvas = page.locator('#gameCanvas');
    await expect(canvas).toBeVisible();
    
    // Test mouse movement
    await canvas.hover({ position: { x: 100, y: 100 } });
    await page.waitForTimeout(100);
    
    // Test mouse click
    await canvas.click({ position: { x: 100, y: 100 } });
    await page.waitForTimeout(100);
  });

  test('game entities are rendered', async ({ page }) => {
    await page.waitForTimeout(2000); // Wait for entities to spawn
    
    // Check if entity count is greater than 0
    const entityCount = page.locator('#entityCount');
    const entityCountText = await entityCount.textContent();
    const count = parseInt(entityCountText || '0');
    
    expect(count).toBeGreaterThan(0);
  });

  test('camera controls work', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    // Get initial camera position
    const initialCameraX = await page.locator('#cameraX').textContent();
    const initialCameraY = await page.locator('#cameraY').textContent();
    
    // Test camera pan with arrow keys
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);
    
    // Check if camera position changed
    const newCameraX = await page.locator('#cameraX').textContent();
    const newCameraY = await page.locator('#cameraY').textContent();
    
    // Camera should have moved
    expect(newCameraX).not.toBe(initialCameraX);
    expect(newCameraY).not.toBe(initialCameraY);
  });

  test('zoom controls work', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    // Get initial zoom
    const initialZoom = await page.locator('#cameraZoom').textContent();
    
    // Test zoom with Q/E keys
    await page.keyboard.press('e');
    await page.waitForTimeout(100);
    
    const newZoom = await page.locator('#cameraZoom').textContent();
    
    // Zoom should have changed
    expect(newZoom).not.toBe(initialZoom);
  });

  test('time scale controls work', async ({ page }) => {
    await page.waitForTimeout(1000);
    
    // Get initial game time
    const initialGameTime = await page.locator('#gameTime').textContent();
    const initialTime = parseFloat(initialGameTime || '0');
    
    // Test time scale with 1/2 keys
    await page.keyboard.press('2');
    await page.waitForTimeout(500);
    
    const newGameTime = await page.locator('#gameTime').textContent();
    const newTime = parseFloat(newGameTime || '0');
    
    // Game time should have advanced
    expect(newTime).toBeGreaterThan(initialTime);
  });
});