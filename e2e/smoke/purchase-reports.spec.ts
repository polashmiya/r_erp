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
  view,
} from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const RECEIVED = 'GetPurchaseReceiveAnalysisReport';
const RETURNED = 'GetPurchaseReturnAnalysisReport';
const LONG_PERIOD = ['1 Sep 2026', '30 Dec 2026'];
const SHORT_PERIOD = ['1 Nov 2026', '30 Nov 2026'];

interface Row {
  TotalRecords: number;
  GrpName: string;
  DimId: number;
  DimName: string;
  ReceiveQty: number;
  NetPayable: number;
  NetReturn: number;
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

test('Purchase received on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/PurchaseReceivedReport');

  await test.step('every GRN of a period, page by page', async () => {
    await setPeriod(page, LONG_PERIOD);
    const answer = await view<Row[]>(page, RECEIVED);
    await expect(page.locator('.erp-table__range')).toContainText(
      `of ${answer[0]!.TotalRecords.toLocaleString('en-IN')}`,
    );
    await expect(totals(page)).toContainText('Total of this page');
    await expect(totals(page)).toContainText(money(sumOf(answer, 'NetPayable')));
    await expect(rows(page).first().getByRole('link')).toHaveAttribute(
      'href',
      `/Procurement/PurchaseReceiveView?id=${answer[0]!.DimId}`,
    );
    const second = asks(page, RECEIVED, 'pageNumber=2');
    await page.getByRole('listitem', { name: '2', exact: true }).click();
    await second;
    await expect(rows(page).first().locator('td').first()).toHaveText('51');
  });

  await test.step('groups with their subtotals, print and Excel', async () => {
    await setPeriod(page, SHORT_PERIOD);
    await choose(page, 'Group by', 'Supplier');
    const answer = await view<Row[]>(page, RECEIVED);
    const groups = new Set(answer.map((row) => row.GrpName)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(groups);
    await expect(rows(page)).toHaveCount(answer.length + groups * 2);

    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Purchase received summary');
    expect(await printed(page)).toContain('Grouped by Supplier');
    expect(await printed(page)).toContain(money(sumOf(answer, 'NetPayable')));
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^PurchaseReceived_\d{8}\.xlsx$/);
  });

  await test.step('the GRNs and the items behind one supplier', async () => {
    await choose(page, 'View by', 'Supplier');
    const answer = await view<Row[]>(page, RECEIVED);
    const first = answer[0]!;
    const own = [RECEIVED, `supplierIds=${first.DimId}&`];
    const receives = asks(page, ...own, 'viewByTypeId=1', 'isDetails=false');
    await rows(page).first().locator('.erp-linkbtn').click();
    await receives;
    await expect(dialog(page)).toContainText(first.DimName.trim());
    await expect(dialog(page).locator('.ant-table-summary')).toContainText(money(first.NetPayable));
    const items = asks(page, ...own, 'isDetails=true');
    await dialog(page).getByText('Items', { exact: true }).click();
    await items;
    await expect(dialog(page).getByRole('columnheader', { name: 'Barcode' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('item by item, limited to an amount', async () => {
    await choose(page, 'Show', 'Details');
    await choose(page, 'Limit by', 'Received qty');
    await page.getByLabel('From', { exact: true }).fill('100');
    await page.getByLabel('To', { exact: true }).fill('5');
    await button(page, 'View').click();
    await expect(page.getByText('“To” cannot be less than “From”')).toBeVisible();
    await page.getByLabel('To', { exact: true }).fill('');
    const limited = asks(
      page,
      RECEIVED,
      'filterByTypeId=3',
      'filterByMinValue=100',
      'isDetails=true',
    );
    await button(page, 'View').click();
    await limited;
    await expect(rows(page).first()).toContainText('GRN-');
  });
});

test('Purchase return on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/PurchaseReturnReport');
  await setPeriod(page, LONG_PERIOD);

  await test.step('every return of a period', async () => {
    const answer = await view<Row[]>(page, RETURNED);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'NetReturn')));
    await expect(rows(page).first().getByRole('link')).toHaveAttribute(
      'href',
      `/Procurement/PurchaseReturnView?id=${answer[0]!.DimId}`,
    );
  });

  await test.step('one return, chosen by its number', async () => {
    const answer = await view<Row[]>(page, RETURNED);
    const { DimId, DimName, NetReturn } = answer[0]!;
    await page.getByRole('combobox', { name: 'Return No.', exact: true }).fill(DimName);
    await page.locator('.ant-select-item-option:visible').filter({ hasText: DimName }).click();
    await page.keyboard.press('Escape');
    const own = asks(page, RETURNED, `returnIds=${DimId}&`);
    const [only, ...others] = await view<Row[]>(page, RETURNED);
    await own;
    expect(others).toHaveLength(0);
    expect(only!.NetReturn).toBe(NetReturn);
    await expect(rows(page)).toHaveCount(1);
  });

  await test.step('suppliers grouped by category, then item by item', async () => {
    await choose(page, 'View by', 'Supplier');
    await choose(page, 'Group by', 'Category');
    const answer = await view<Row[]>(page, RETURNED);
    const groups = new Set(answer.map((row) => row.GrpName)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(groups);
    await choose(page, 'Show', 'Details');
    const details = asks(page, RETURNED, 'isDetails=true', 'groupByTypeId=3');
    await button(page, 'View').click();
    await details;
    await expect(page.getByRole('columnheader', { name: 'Return No.' })).toBeVisible();
    await expect(totals(page)).toContainText('Total of this page');
  });
});
