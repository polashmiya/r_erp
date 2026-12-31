import { expect as baseExpect, test, type Page, type Response } from '@playwright/test';
import { fieldError } from '../support/form';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Inventory/ItemDispose';
const FINAL_WRITES = /\/Inventory\/(Approve|Reject)ItemDispose|\/Inventory\/SendItemDispose/;
const REMARKS = 'ZZT e2e dispose';
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const lines = (page: Page) => page.locator('.erp-lines tbody tr');
const qtyOf = (page: Page) => page.getByRole('spinbutton', { name: /^Dispose qty/ });
const search = (page: Page) => page.getByRole('combobox', { name: 'Search items' });
const answerOf = (page: Page, name: string) =>
  page.waitForResponse((response) => response.url().includes(`/Inventory/${name}`));
const dataOf = async (response: Promise<Response>) => (await (await response).json()).data;

async function choose(page: Page, label: string, name?: string) {
  await page.getByRole('combobox', { name: label }).click();
  const option = name ? optionsOf(page).filter({ hasText: name }) : optionsOf(page);
  await option.first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

async function pick(page: Page, term: string) {
  await search(page).fill(term);
  await optionsOf(page).filter({ hasText: term }).first().click();
}

async function saveAs(page: Page, name: string) {
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${name}`) }).click();
}

const fake = (page: Page, url: RegExp, data: unknown) =>
  page
    .context()
    .route(url, (route) => route.fulfill({ json: { success: true, message: '', data } }));

const stockItem = {
  ItemId: 21,
  ItemCode: 'ZZT-21',
  Barcode: null,
  ItemName: 'ZZT sponge',
  UomName: 'PCS',
  IsNoDecimalQty: true,
  SupplierName: 'ZZT supplier',
  LastCostPrice: 90,
  AverageCostPrice: 100,
  SalesPrice: 150,
  CurrentStock: 5,
  PendingQty: 2,
};
const soldOut = { ...stockItem, ItemId: 22, ItemName: 'ZZT towel', CurrentStock: 2 };

const header = {
  ItemDisposeId: FAKE_ID,
  AdjustmentTypeId: 29,
  Code: 'ID-ZZT',
  TransactionDate: '2026-01-03T00:00:00',
  Status: 'Rejected',
  BranchId: 1,
  BranchName: 'ZZT branch',
  WarehouseId: 1,
  WarehouseName: 'ZZT warehouse',
  Remarks: REMARKS,
  ReviewComment: 'ZZT count again',
  RejectReason: 'ZZT not broken',
  VoucherCode: null,
  TotalItems: 1,
  TotalQty: 2,
  TotalCost: 200,
  TotalSales: 300,
  CanEdit: false,
  CanDelete: false,
};
const line = { ...stockItem, ItemDisposeDetailsId: 1, DisposeQty: 2, StockAfter: 3 };

test('Dispose on the real server: list, print, draft, edit, save and delete', async ({ page }) => {
  await page.context().route(FINAL_WRITES, (route) => route.abort());
  await page.addInitScript(() => {
    window.print = () => {
      const sheet = document.querySelector('.erp-print');
      sessionStorage.setItem('printed', `${sheet?.className} ${sheet?.textContent}`);
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);

  const all = answerOf(page, 'GetItemDisposeList?');
  await page.goto(`${LIST_URL}?fromDate=2026-01-01`);
  const list = await dataOf(all);
  await expect(rows(page)).toHaveCount(list.Items.length);
  await expect(page.locator('.erp-table')).toContainText(`of ${list.TotalCount}`);

  const opened = answerOf(page, 'GetItemDisposeById?');
  const newest = rows(page).filter({ hasNotText: 'ZZT' }).first();
  await newest.getByRole('button', { name: 'View' }).click();
  const { Header, Items } = await dataOf(opened);
  await expect(heading(page, Header.Code)).toBeVisible();

  await test.step('A4 and receipt print', async () => {
    const printed = () => page.evaluate(() => sessionStorage.getItem('printed'));
    await page.getByRole('button', { name: 'Print', exact: true }).click();
    await expect.poll(printed).toMatch(/^erp-print .*Dispose I.*Taka/);
    await page.getByRole('button', { name: 'Print receipt' }).click();
    await expect.poll(printed).toMatch(/is-receipt .*Cost value/);
  });

  const inStock = (Items as (typeof stockItem)[]).find((item) => item.CurrentStock > 2);
  test.skip(!inStock, 'No item of the newest dispose is in stock');

  await test.step('a draft needs no remarks', async () => {
    await page.goto(LIST_URL);
    await page.getByRole('button', { name: 'New dispose' }).first().click();
    await choose(page, 'Branch', Header.BranchName);
    await choose(page, 'Warehouse', Header.WarehouseName);
    await pick(page, inStock?.Barcode ?? inStock?.ItemCode ?? '');
    await expect(lines(page)).toHaveCount(1);
    await expect(qtyOf(page)).toBeFocused();
    await saveAs(page, 'Save as draft');
    await expect(toast(page)).toContainText(/Draft ID-\S+ saved/);
    await expect(page.getByText('Draft', { exact: true }).last()).toBeVisible();
  });

  await test.step('it is edited, sent for approval and deleted', async () => {
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(qtyOf(page)).toHaveValue('1');
    await qtyOf(page).fill('2');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(fieldError(page, 'Remarks is required')).toBeVisible();
    await page.getByLabel('Remarks').fill(REMARKS);
    const saved = answerOf(page, 'SaveItemDispose');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    const { ItemDisposeCode: code, Status } = await dataOf(saved);
    expect(Status).toBe('Pending');
    await expect(heading(page, code)).toBeVisible();
    await expect(page.getByText(REMARKS)).toBeVisible();

    await page.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast(page)).toContainText(`${code} deleted`);
    await expect(page).toHaveURL(new RegExp(`${LIST_URL}$`));
    await expect(page.locator('tbody').getByText(code)).toHaveCount(0);
  });
});

test('Dispose with faked answers: stock limits, warehouse change and refusals', async ({
  page,
}) => {
  const saved = { ItemDisposeId: FAKE_ID, ItemDisposeCode: 'ID-ZZT', Status: 'Pending' };
  await fake(page, /\/Inventory\/(Save|Delete|Approve|Reject)ItemDispose$/, saved);
  await fake(page, /\/SearchItemDisposeItems\?/, [stockItem, soldOut]);
  await fake(page, /\/SearchItemDisposeItems\?.*search=ZZT-22/, [soldOut]);
  await fake(page, /\/GetItemDisposeItemsByBarcodes$/, [{ ...stockItem, CurrentStock: 3 }]);
  await fake(page, /\/GetItemDisposeById\?/, { Header: header, Items: [line], History: [] });
  await signIn(page);
  await page.goto('/Inventory/ItemDisposeCreate');
  await choose(page, 'Branch');
  await choose(page, 'Warehouse');

  await test.step('only free stock can be taken', async () => {
    await search(page).fill('ZZT');
    await expect(optionsOf(page).filter({ hasText: 'ZZT towel' })).toHaveClass(/disabled/);
    await search(page).fill('ZZT-22');
    await search(page).press('Enter');
    await expect(toast(page)).toContainText('ZZT towel is not in stock');
    await pick(page, 'ZZT sponge');
    await qtyOf(page).fill('4');
    await expect(lines(page)).toContainText('Only 3 available');
    await qtyOf(page).fill('');
    await saveAs(page, 'Save as draft');
    await expect(page.locator('.ant-form-item-explain-error')).toHaveText([
      'ZZT sponge: Enter a qty more than 0',
    ]);
    await qtyOf(page).fill('3');
    await qtyOf(page).press('Enter');
    await expect(search(page)).toBeFocused();
    await expect(page.locator('.erp-fbar .is-strong')).toContainText('300.00');
    await expect(page.locator('.ant-form-item-explain-error')).toHaveCount(0);
  });

  await test.step('a CSV file adds to the line, but not over the stock', async () => {
    await page.getByRole('button', { name: 'Import from a CSV file' }).click();
    await page.locator('.ant-modal input[type=file]').setInputFiles({
      name: 'dispose.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('ZZT-21,9'),
    });
    const modal = page.getByRole('dialog');
    await expect(modal).toContainText('No barcode with a quantity was found');
    await expect(modal).toContainText('ZZT sponge: Only 1 available');
    await modal.getByRole('button', { name: 'Close' }).click();
    await expect(qtyOf(page)).toHaveValue('3');
  });

  await test.step('another date reads the stock again', async () => {
    const asked = page.waitForRequest(/GetItemDisposeItemsByBarcodes$/);
    await page.getByLabel('Date').fill('1 Dec 2026');
    await page.getByLabel('Date').press('Enter');
    expect((await asked).postDataJSON()).toMatchObject({
      AsOfDate: '2026-12-01',
      Barcodes: ['ZZT-21'],
    });
    await expect(lines(page)).toContainText('Only 1 available');
    await qtyOf(page).fill('1');
  });

  await test.step('save and start another keeps the warehouse', async () => {
    await page.getByLabel('Remarks').fill(REMARKS);
    const sent = page.waitForRequest(/SaveItemDispose$/);
    await saveAs(page, 'Save and start another');
    expect((await sent).postDataJSON()).toMatchObject({
      ItemDisposeId: 0,
      AdjustmentTypeId: 29,
      SaveAs: 'Pending',
      TransactionDate: '2026-12-01',
      Remarks: REMARKS,
      Items: [{ ItemId: 21, Qty: 1 }],
    });
    await expect(toast(page)).toContainText('ID-ZZT saved');
    await expect(lines(page)).toHaveCount(0);
    await expect(page.getByLabel('Remarks')).toHaveValue('');
    await pick(page, 'ZZT sponge');
    await expect(lines(page)).toHaveCount(1);
  });

  await test.step('a refusal of the server is shown and nothing is lost', async () => {
    await page
      .context()
      .route(/SaveItemDispose$/, (route) =>
        route.fulfill({ status: 400, json: { success: false, message: 'Out of stock: ZZT' } }),
      );
    await page.getByLabel('Remarks').fill(REMARKS);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(toast(page)).toContainText('Out of stock: ZZT');
    await expect(lines(page)).toHaveCount(1);
  });

  await test.step('a rejected one shows why and cannot be changed', async () => {
    page.on('dialog', (dialog) => void dialog.accept());
    await page.goto(`/Inventory/ItemDisposeEdit?id=${FAKE_ID}`);
    await expect(page).toHaveURL(/ItemDisposeView\?id=/);
    await expect(page.getByText('ZZT not broken')).toBeVisible();
    await expect(page.getByText('ZZT count again')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(0);
  });
});
