import { expect as baseExpect, test, type Page } from '@playwright/test';
import {
  button,
  catchPrint,
  choose,
  dialog,
  money,
  printed,
  rows,
  setPeriod,
  sumOf,
  totals,
} from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const BY_SUPPLIER = 'GetSupplierAnalysisReport';
const MOVED_PERIOD = ['1 Aug 2026', '31 Aug 2026'];

interface SupplierRow {
  SupplierID: number;
  SupplierName: string;
  SoldAmtSale: number;
  RcvAmt: number;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

test.beforeEach(async ({ page }) => {
  await catchPrint(page);
  await signIn(page);
});

const asks = (page: Page, ...parts: string[]) =>
  page.waitForRequest((request) => parts.every((part) => request.url().includes(part)));

test('Supplier analysis on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/SupplierAnalysisReport');
  const suppliers = page.getByRole('combobox', { name: 'Supplier', exact: true });
  const options = page.locator('.ant-select-item-option:visible');

  await test.step('needs at least one supplier', async () => {
    await setPeriod(page, MOVED_PERIOD);
    await button(page, 'View').click();
    await expect(page.getByText('Supplier is required')).toBeVisible();
  });

  const answer = await test.step('two suppliers with their totals, print and Excel', async () => {
    await suppliers.click();
    await options.nth(0).click();
    await options.nth(1).click();
    await page.keyboard.press('Escape');
    const answers: Promise<SupplierRow[]>[] = [];
    page.on('response', (response) => {
      if (response.url().includes(BY_SUPPLIER)) answers.push(response.json());
    });
    await button(page, 'View').click();
    await expect(rows(page)).toHaveCount(2);
    const found = (await Promise.all(answers)).flat();
    expect(found).toHaveLength(2);
    await expect(rows(page).first()).toContainText(found[0]!.SupplierName.trim());
    const sold = sumOf(found, 'SoldAmtSale');
    await expect(totals(page)).toContainText(sold ? money(sold) : '—');

    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Supplier analysis summary');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^SupplierAnalysis_\d{8}\.xlsx$/);
    return found;
  });

  await test.step('the items of one supplier, from its row and as a report', async () => {
    const { SupplierID, SupplierName } = answer[0]!;
    const own = [BY_SUPPLIER, `supplierIds=${SupplierID}&`, 'isDetails=true'];
    const items = asks(page, ...own);
    await rows(page).first().locator('.erp-linkbtn').click();
    await items;
    await expect(dialog(page)).toContainText(SupplierName.trim());
    await expect(dialog(page).getByRole('columnheader', { name: 'Barcode' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await choose(page, 'Show', 'Details');
    const details = asks(page, BY_SUPPLIER, 'isDetails=true');
    await button(page, 'View').click();
    expect((await details).url()).toMatch(/supplierIds=\d+&/);
    await expect(page.getByRole('columnheader', { name: 'Average cost' })).toBeVisible();
  });
});
