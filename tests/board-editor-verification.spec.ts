import { test, expect } from '@playwright/test';

test.describe('Board Editor Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('can access board editor from FEN import modal', async ({ page }) => {
    // Find and click the "Start from Position" or FEN import button
    // The button might be in different places depending on the current view
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();

    // Click on the Board Editor tab
    const editorTab = page.getByTestId('tab-editor');
    await expect(editorTab).toBeVisible();
    await editorTab.click();

    // Verify the board editor is visible
    await expect(page.getByTestId('editor-square-e4')).toBeVisible();
  });

  test('can place pieces on the board', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Clear the board first
    await page.getByTestId('editor-clear').click();

    // Select white king from palette
    await page.getByTestId('palette-w-k').click();

    // Place white king on e1
    await page.getByTestId('editor-square-e1').click();

    // Select black king from palette
    await page.getByTestId('palette-b-k').click();

    // Place black king on e8
    await page.getByTestId('editor-square-e8').click();

    // Verify position is valid (needs both kings)
    const validationStatus = page.getByTestId('validation-status');
    await expect(validationStatus).toContainText('Valid Position');
  });

  test('validates illegal positions correctly', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Clear the board - should be invalid (no kings)
    await page.getByTestId('editor-clear').click();

    // Verify position is invalid
    const validationStatus = page.getByTestId('validation-status');
    await expect(validationStatus).toContainText('Invalid Position');
    await expect(validationStatus).toContainText('white king');
    await expect(validationStatus).toContainText('black king');
  });

  test('can toggle turn selection', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Default should be white to move - check FEN shows 'w'
    const fenDisplay = page.getByTestId('generated-fen');
    await expect(fenDisplay).toContainText(' w ');

    // Click black turn button
    await page.getByTestId('turn-black').click();

    // FEN should now show 'b'
    await expect(fenDisplay).toContainText(' b ');
  });

  test('can toggle castling rights', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Reset to starting position to have all castling rights
    await page.getByTestId('editor-reset').click();

    // FEN should show KQkq for full castling rights
    const fenDisplay = page.getByTestId('generated-fen');
    await expect(fenDisplay).toContainText(' KQkq ');

    // Toggle off white kingside castling
    await page.getByTestId('castling-wk').click();

    // FEN should now show Qkq (no K)
    await expect(fenDisplay).toContainText(' Qkq ');

    // Toggle off all remaining castling rights
    await page.getByTestId('castling-wq').click();
    await page.getByTestId('castling-bk').click();
    await page.getByTestId('castling-bq').click();

    // FEN should show - for no castling rights
    await expect(fenDisplay).toContainText(' - ');
  });

  test('generates correct FEN for starting position', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Reset to starting position
    await page.getByTestId('editor-reset').click();

    // Verify the generated FEN matches standard starting position
    const fenDisplay = page.getByTestId('generated-fen');
    await expect(fenDisplay).toContainText('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  test('can copy FEN to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Click copy button
    await page.getByTestId('copy-fen').click();

    // Verify "Copied!" feedback appears
    await expect(page.getByTestId('copy-fen')).toContainText('Copied');
  });

  test('can use erase mode to remove pieces', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Reset to starting position
    await page.getByTestId('editor-reset').click();

    // Activate erase mode
    await page.getByTestId('palette-erase').click();

    // Click on e2 pawn to remove it
    await page.getByTestId('editor-square-e2').click();

    // Verify FEN changed - e2 pawn should be gone
    const fenDisplay = page.getByTestId('generated-fen');
    // Should have 7P not 8P in rank 2 now (format: PPPPPPPP becomes PPP1PPPP or similar)
    const fenText = await fenDisplay.textContent();
    expect(fenText).not.toContain('PPPPPPPP');
  });

  test('can set en passant square', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // By default en passant should be none
    const fenDisplay = page.getByTestId('generated-fen');

    // Set en passant square to e6 (for white to move)
    await page.getByTestId('ep-e6').click();

    // FEN should now contain e6
    await expect(fenDisplay).toContainText(' e6 ');

    // Clear en passant
    await page.getByTestId('ep-none').click();

    // FEN should have - for en passant
    await expect(fenDisplay).toContainText(' - ');
  });

  test('can start game from custom position', async ({ page }) => {
    // Open FEN import modal and go to board editor
    const fenButton = page.getByRole('button', { name: /position|fen|custom/i }).first();
    await fenButton.click();
    await page.getByTestId('tab-editor').click();

    // Use starting position (valid)
    await page.getByTestId('editor-reset').click();

    // Click Start Game button
    await page.getByTestId('start-game-button').click();

    // Modal should close and game should start
    // The chess board should be visible
    await expect(page.getByTestId('chess-board')).toBeVisible();
  });
});
