import { expect as baseExpect, test, type Page, type Response } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Inventory/StockAdjustment';
const FINAL_WRITES = /\/Inventory\/(Approve|Reject)ItemDispose|\/Inventory\/SendItemDispose/;
const REMARKS = 'ZZT e2e adjustment';
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const lines = (page: Page) => page.locator('.erp-lines tbody tr');
const countOf = (page: Page, item: string | RegExp = '') =>
  lines(page)
    .filter({ hasText: item })
    .getByRole('spinbutton', { name: /^Physical stock/ });
const sameCount = (page: Page) =>
  lines(page).getByRole('button', { name: /^Physical stock.*same/i });
const errors = (page: Page) => page.locator('.ant-form-item-explain-error');
const save = (page: Page) => page.getByRole('button', { name: 'Save', exact: true });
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
  await page.getByRole('combobox', { name: 'Search items' }).fill(term);
  await optionsOf(page).filter({ hasText: term }).first().click();
}

async function importCsv(page: Page, text: string) {
  await page.getByRole('button', { name: 'Import from a CSV file' }).click();
  await page.locator('.ant-modal input[type=file]').setInputFiles({
    name: 'count.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(text),
  });
}

const fake = (page: Page, url: RegExp, data: unknown) =>
  page
    .context()
    .route(url, (route) => route.fulfill({ json: { success: true, message: '', data } }));

const sponge = {
  ItemId: 21,
  ItemCode: 'ZZT-21',
  Barcode: '990021',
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
const towel = {
  ...sponge,
  ItemId: 22,
  ItemCode: 'ZZT-22',
  Barcode: null,
  ItemName: 'ZZT towel',
  CurrentStock: 0,
};

const header = {
  ItemDisposeId: FAKE_ID,
  AdjustmentTypeId: 28,
  Code: 'IA-ZZT',
  TransactionDate: '2026-01-03T00:00:00',
  Status: 'Pending',
  BranchId: 1,
  BranchName: 'ZZT branch',
  WarehouseId: 1,
  WarehouseName: 'ZZT warehouse',
  Remarks: REMARKS,
  ReviewComment: null,
  RejectReason: null,
  VoucherCode: null,
  TotalItems: 1,
  TotalSystemStock: 9,
  TotalPhysicalStock: 7,
  TotalUpDownQty: -2,
  TotalUpDownCost: -200,
  TotalUpDownSales: -300,
  CanEdit: true,
  CanDelete: true,
};
const line = {
  ...sponge,
  ItemDisposeDetailsId: 1,
  DisposeQty: 0,
  SystemStock: 9,
  PhysicalQty: 7,
  UpDownQty: -2,
  UpDownCost: -200,
  UpDownSales: -300,
};

test('Stock Adjustment on the real server: list, print, draft, edit, save and delete', async ({
  page,
}) => {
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

  const opened = answerOf(page, 'GetItemDisposeById?');
  const newest = rows(page).filter({ hasNotText: 'ZZT' }).first();
  await newest.getByRole('button', { name: 'View' }).click();
  const { Header, Items } = await dataOf(opened);
  expect(Header.AdjustmentTypeId).toBe(28);
  await expect(heading(page, Header.Code)).toBeVisible();

  await test.step('A4 print', async () => {
    await page.getByRole('button', { name: 'Print', exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('printed')))
      .toMatch(/^erp-print .*Stock Adjustment I.*Physical stock/);
  });

  await test.step('a draft may keep the count as it is', async () => {
    await page.goto(LIST_URL);
    await page.getByRole('button', { name: 'New adjustment' }).first().click();
    await choose(page, 'Branch', Header.BranchName);
    await choose(page, 'Warehouse', Header.WarehouseName);
    await pick(page, Items[0].Barcode ?? Items[0].ItemCode);
    await expect(lines(page)).toHaveCount(1);
    await expect(countOf(page)).toBeFocused();
    await sameCount(page).click();
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('menuitem', { name: /^Save as draft/ }).click();
    await expect(toast(page)).toContainText(/Draft IA-\S+ saved/);
  });

  await test.step('it is edited, sent for approval and deleted', async () => {
    await page.getByRole('button', { name: 'Edit' }).click();
    const count = Number(await countOf(page).inputValue()) + 2;
    await page.getByLabel('Remarks').fill(REMARKS);
    await save(page).click();
    await expect(errors(page)).toContainText(['Nothing to adjust']);
    await countOf(page).fill(String(count));
    await expect(page.locator('.erp-fbar')).toContainText('+2');
    const saved = answerOf(page, 'SaveItemDispose');
    await save(page).click();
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

test('Stock Adjustment with faked answers: counting, CSV import and editing', async ({ page }) => {
  const saved = { ItemDisposeId: FAKE_ID, ItemDisposeCode: 'IA-ZZT', Status: 'Pending' };
  await fake(page, /\/Inventory\/(Save|Delete|Approve|Reject)ItemDispose$/, saved);
  await fake(page, /\/SearchItemDisposeItems\?/, [sponge, towel]);
  await fake(page, /\/GetItemDisposeItemsByBarcodes$/, [sponge, towel]);
  await fake(page, /\/GetItemDisposeById\?/, { Header: header, Items: [line], History: [] });
  await signIn(page);
  await page.goto('/Inventory/StockAdjustmentCreate');
  await choose(page, 'Branch');
  await choose(page, 'Warehouse');

  await test.step('the count starts empty and one press takes the system stock', async () => {
    await pick(page, 'ZZT sponge');
    await expect(countOf(page)).toHaveValue('');
    await expect(page.getByText('0 of 1 counted')).toBeVisible();
    await sameCount(page).click();
    await expect(countOf(page)).toHaveValue('5');
    await countOf(page).fill('3');
    await expect(lines(page)).toContainText('-200.00');
    await expect(lines(page)).toContainText('-300.00');
    await countOf(page).fill('');
    await expect(page.getByText('0 of 1 counted')).toBeVisible();
  });

  await test.step('a CSV file fills in the counts and tells what it left out', async () => {
    const asked = page.waitForRequest(/GetItemDisposeItemsByBarcodes$/);
    await importCsv(
      page,
      'Barcode,Physical stock\r\n990021,4\r\nzzt-21,2\r\nZZT-22,3\r\nZZT-99,1\r\nZZT-0,-1',
    );
    expect((await asked).postDataJSON()).toMatchObject({
      AdjustmentTypeId: 28,
      Barcodes: ['990021', 'zzt-21', 'ZZT-22', 'ZZT-99'],
    });
    const modal = page.getByRole('dialog');
    await expect(modal).toContainText('2 items imported');
    await expect(modal).toContainText(/Not found \(1\)\s*ZZT-99/);
    await expect(modal).toContainText(/Skipped \(1\)\s*ZZT-0: Enter the counted stock/);
    await modal.getByRole('button', { name: 'Close' }).click();
    await expect(modal).toBeHidden();
    await expect(countOf(page, 'ZZT sponge')).toHaveValue('6');
    await expect(countOf(page, 'ZZT towel')).toHaveValue('3');
    await expect(page.locator('.erp-fbar .is-strong')).toContainText('+400.00');
  });

  await test.step('the counts are sent, not the differences', async () => {
    await page.getByLabel('Remarks').fill(REMARKS);
    const sent = page.waitForRequest(/SaveItemDispose$/);
    await save(page).click();
    const body = (await sent).postDataJSON();
    expect(body).toMatchObject({ ItemDisposeId: 0, AdjustmentTypeId: 28, SaveAs: 'Pending' });
    expect(body.Items).toHaveLength(2);
    expect(body.Items).toEqual(
      expect.arrayContaining([
        { ItemId: 21, Qty: 6 },
        { ItemId: 22, Qty: 3 },
      ]),
    );
    await expect(heading(page, 'IA-ZZT')).toBeVisible();
  });

  await test.step('editing shows that the stock moved since it was saved', async () => {
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(countOf(page)).toHaveValue('7');
    await expect(lines(page)).toContainText('Was 9 when saved');
    await expect(lines(page)).toContainText('+2');
    await countOf(page).fill('5');
    await save(page).click();
    await expect(errors(page)).toContainText(['Nothing to adjust']);
  });
});
