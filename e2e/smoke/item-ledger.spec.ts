import { expect as baseExpect, test } from '@playwright/test';
import {
  button,
  catchPrint,
  choose,
  dialog,
  printed,
  rows,
  setPeriod,
  view,
} from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const SUMMARY = 'GetItemHistorySummary';
const LINES = 'GetItemHistoryDetails';
const STOCK = 'GetCurrentStockWarehouseAndSellingPriceWise';

interface ItemRow {
  ItemID: number;
  ClosingStock: number;
  HeaderJson: string;
}

interface LineRow {
  BalanceQty: number;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

const quantity = (value: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 }).format(value);

test('Item ledger on the real server agrees with its answers', async ({ page }) => {
  await catchPrint(page);
  await signIn(page);
  await page.goto('/Reports/ItemLedger');
  await setPeriod(page, ['1 Aug 2026', '31 Aug 2026']);

  await test.step('needs an item', async () => {
    await button(page, 'View').click();
    await expect(page.getByText('Item is required')).toBeVisible();
  });

  let barcode = '';
  await test.step('one item, then its ledger and its stock', async () => {
    await page.getByRole('combobox', { name: 'Item', exact: true }).click();
    await page.locator('.ant-select-item-option:visible').first().click();
    await page.keyboard.press('Escape');
    const [item] = await view<ItemRow[]>(page, SUMMARY);
    barcode = (JSON.parse(item!.HeaderJson) as { Barcode: string }).Barcode.trim();
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText(barcode);

    const answer = page.waitForResponse((response) => response.url().includes(LINES));
    await rows(page).first().locator('.erp-linkbtn').click();
    const lines = (await (await answer).json()) as LineRow[];
    await expect(dialog(page)).toContainText(barcode);
    await expect(dialog(page)).toContainText(`of ${quantity(lines.length)}`);
    await expect(dialog(page).locator('tbody tr.ant-table-row').first()).toContainText(
      lines[0]!.BalanceQty ? quantity(lines[0]!.BalanceQty) : '—',
    );
    const stock = page.waitForResponse((response) => response.url().includes(STOCK));
    await dialog(page).getByRole('button', { name: 'Stock by warehouse' }).click();
    await stock;
    await expect(page.getByRole('dialog', { name: 'Stock by warehouse' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('pasted barcodes choose items and say what is missing', async () => {
    await button(page, 'Reset').click();
    await setPeriod(page, ['1 Aug 2026', '31 Aug 2026']);
    await button(page, 'Paste barcodes').click();
    await dialog(page).getByRole('textbox').fill(`${barcode}\nZZT-NOT-THERE`);
    await button(page, 'Choose items').click();
    await expect(dialog(page)).toContainText('ZZT-NOT-THERE');
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    const answer = await view<ItemRow[]>(page, SUMMARY);
    expect(answer).toHaveLength(1);
  });

  await test.step('the ledger as its own report, printed and exported', async () => {
    await choose(page, 'Show', 'Ledger of one item');
    await choose(page, 'Transaction type', 'Purchase');
    await view(page, LINES);
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain(barcode);
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^ItemLedger_\d{8}\.xlsx$/);
  });
});
