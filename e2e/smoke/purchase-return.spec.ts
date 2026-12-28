import { expect as baseExpect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Procurement/PurchaseReturn';
const WITH_GRN_URL = '/Procurement/PurchaseReturnCreate';
const WITHOUT_GRN_URL = '/Procurement/PurchaseReturnCreateWithoutRef';
const WRITES = /\/Purchase\/(Save|Cancel|Approve|Reject)PurchaseReturn$/;
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const lines = (page: Page) => page.locator('.erp-lines tbody tr');
const qtyOf = (page: Page, name: string) => page.getByLabel(`Return qty: ${name}`, { exact: true });
const netTotal = (page: Page) => page.locator('.erp-totals .is-strong');

async function chooseFirst(page: Page, label: string) {
  await page.getByRole('combobox', { name: label }).click();
  await expect(optionsOf(page).first()).toBeVisible();
  await page.getByRole('combobox', { name: label }).press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
}

async function chooseSource(page: Page) {
  await chooseFirst(page, 'Supplier');
  await chooseFirst(page, 'Branch');
  await chooseFirst(page, 'Warehouse');
}

const fake = (page: Page, url: RegExp, data: unknown) =>
  page
    .context()
    .route(url, (route) => route.fulfill({ json: { success: true, message: '', data } }));

const grnLine = {
  PurchaseReceiveId: 7,
  GrnCode: 'GRN-ZZT-7',
  GrnDate: '2026-01-02T00:00:00',
  GrnVatMode: 2,
  ItemId: 11,
  ItemCode: 'ZZT-11',
  Barcode: null,
  ItemName: 'ZZT soap',
  UomName: 'PCS',
  IsFree: false,
  ReceivedQty: 10,
  ReturnableQty: 8,
  CurrentStock: 9,
  PendingReturnQty: 0,
  MaxReturnQty: 8,
  CostPrice: 100,
  SalePrice: 150,
  GrnLineDiscount: 50,
  GrnLineVat: 95,
  GrnLineOtherCost: 20,
};
const secondGrn = { ...grnLine, PurchaseReceiveId: 8, GrnCode: 'GRN-ZZT-8' };
const otherVat = { ...grnLine, PurchaseReceiveId: 9, GrnCode: 'GRN-ZZT-9', GrnVatMode: 1 };

const stockItem = {
  ItemId: 21,
  ItemCode: 'ZZT-21',
  BarCode: null,
  ItemName: 'ZZT sponge',
  UomName: 'PCS',
  WarehouseStock: 5,
  LastSupplierCost: 100,
  LastCostPrice: 90,
  SalesPrice: 150,
  PurchaseVatPercentage: 15,
  IsNoDecimalQty: true,
};
const soldOut = { ...stockItem, ItemId: 22, ItemName: 'ZZT towel', WarehouseStock: 0 };

test('Purchase Return on the real server: list, view and print', async ({ page }) => {
  await page.context().route(WRITES, (route) => route.abort());
  await page.addInitScript(() => {
    window.print = () => {
      const sheet = document.querySelector('.erp-print');
      sessionStorage.setItem('printed', `${sheet?.className} ${sheet?.textContent}`);
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);

  await test.step('the list shows the last month, its totals and the filters', async () => {
    const first = page.waitForResponse((r) => r.url().includes('/GetPurchaseReturnList?'));
    await page.goto(LIST_URL);
    const params = new URL((await first).url()).searchParams;
    expect(params.get('fromDate')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(params.get('status')).toBeNull();

    const all = page.waitForResponse((r) => r.url().includes('/GetPurchaseReturnList?'));
    await page.goto(`${LIST_URL}?fromDate=2026-01-01&status=Approved&returnType=WithRef`);
    const { data } = await (await all).json();
    await expect(page.locator('.erp-table')).toContainText(`of ${data.TotalCount}`);
    await expect(rows(page)).toHaveCount(data.Items.length);
    await expect(rows(page).first()).toContainText(data.Items[0].GrnCodes);
    await expect(page.locator('tfoot')).toContainText('Total');
    await expect(page.locator('tbody').getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });

  await test.step('an approved return can be viewed and printed but not edited', async () => {
    const details = page.waitForResponse((r) => r.url().includes('/GetPurchaseReturnById?'));
    await rows(page).first().getByRole('button', { name: 'View' }).click();
    const { Header } = (await (await details).json()).data;
    await expect(heading(page, Header.PurchaseReturnCode)).toBeVisible();
    await expect(page.getByText('Approved', { exact: true }).last()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel return' })).toHaveCount(0);

    const printed = () => page.evaluate(() => sessionStorage.getItem('printed'));
    await page.getByRole('button', { name: 'Print', exact: true }).click();
    await expect.poll(printed).toMatch(/^erp-print .*Purchase Return .*Taka/);
    await page.getByRole('button', { name: 'Print receipt' }).click();
    await expect.poll(printed).toMatch(/is-receipt .*Purchase Return .*Net amount/);
    await expect(page.locator('.erp-print')).toHaveCount(0);

    await page.goto(`/Procurement/PurchaseReturnEdit?id=${Header.PurchaseReturnId}`);
    await expect(page).toHaveURL(/PurchaseReturnView\?id=/);
  });
});

test('Purchase Return with faked answers: with and without a GRN, edit and cancel', async ({
  page,
}) => {
  const saved = { PurchaseReturnId: FAKE_ID, PurchaseReturnCode: 'RET-ZZT', Status: 'Pending' };
  await fake(page, WRITES, saved);
  await fake(page, /\/GetPurchaseReturnableLines\?/, [grnLine, secondGrn, otherVat]);
  await fake(page, /\/GetPurchaseReturnGrns\?/, [
    { PurchaseReceiveId: 7, GrnCode: 'GRN-ZZT-7', TransactionDate: '2026-01-02', ReturnableQty: 8 },
  ]);
  await fake(page, /\/SearchPurchaseReturnItems\?/, [stockItem, soldOut]);
  await signIn(page);

  await test.step('with a GRN: the limits follow stock and VAT mode', async () => {
    await page.goto(LIST_URL);
    await page.getByRole('button', { name: 'New return' }).click();
    await page.getByRole('menuitem', { name: /^With GRN/ }).click();
    await expect(page).toHaveURL(new RegExp(`${WITH_GRN_URL}$`));
    await expect(page.getByText('Nothing to return yet')).toBeVisible();
    await chooseSource(page);
    await expect(lines(page)).toHaveCount(3);

    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.ant-form-item-explain-error')).toHaveText([
      'Enter a return qty on at least one line',
    ]);

    const first = qtyOf(page, 'ZZT soap GRN-ZZT-7');
    const second = qtyOf(page, 'ZZT soap GRN-ZZT-8');
    await first.fill('9');
    await expect(lines(page).first()).toContainText('Only 8 can still be returned');
    await expect(qtyOf(page, 'ZZT soap GRN-ZZT-9')).toBeDisabled();
    await expect(page.getByRole('combobox', { name: 'Supplier' })).toBeDisabled();
    await first.fill('2');
    await first.press('Enter');
    await expect(second).toBeFocused();
    await expect(netTotal(page)).toContainText('213.00');
    await page.getByRole('button', { name: /^Max .*GRN-ZZT-8$/ }).click();
    await expect(second).toHaveValue('7');

    await page.getByRole('button', { name: 'Clear quantities' }).click();
    await expect(page.getByRole('combobox', { name: 'Supplier' })).toBeEnabled();
    await page.getByRole('button', { name: 'Return all' }).click();
    await expect(first).toHaveValue('8');
    await expect(second).toHaveValue('1');
  });

  await test.step('picking a GRN asks for its lines and keeps what was entered', async () => {
    const asked = page.waitForRequest((r) => /ReturnableLines\?.*grnIds=7/.test(r.url()));
    await page.getByRole('combobox', { name: 'GRN' }).click();
    await optionsOf(page).filter({ hasText: 'GRN-ZZT-7' }).click();
    expect(new URL((await asked).url()).searchParams.get('fromDate')).toBeNull();
    await page.getByRole('combobox', { name: 'GRN' }).press('Escape');
    await expect(qtyOf(page, 'ZZT soap GRN-ZZT-7')).toHaveValue('8');
  });

  await test.step('saving sends the chosen lines and opens the return', async () => {
    const details = {
      Header: {
        ...saved,
        ReturnTypeId: 3,
        TransactionDate: '2026-01-03T00:00:00',
        BranchId: 1,
        BranchName: 'ZZT branch',
        WarehouseId: 1,
        WarehouseName: 'ZZT warehouse',
        SupplierId: 1,
        SupplierName: 'ZZT supplier',
        VatMode: 0,
        Remarks: 'ZZT',
        ChallanNo: 'RC-ZZT',
      },
      Items: [
        {
          PurchaseReturnDetailsId: 1,
          ItemId: 21,
          ItemCode: 'ZZT-21',
          ItemName: 'ZZT sponge',
          IsFree: false,
          Qty: 2,
          CostPrice: 100,
          VatPercent: 0,
          NetCost: 200,
          SalePrice: 150,
          CurrentStock: 5,
        },
      ],
      History: [{ EventName: 'Created', ByUserName: 'ZZT user', At: '2026-01-03T10:00:00' }],
    };
    await fake(page, /\/GetPurchaseReturnById\?/, details);
    await page.getByLabel('Reason').fill(' ZZT damaged ');
    const sent = page.waitForRequest((r) => WRITES.test(r.url()));
    await page.keyboard.press('Control+s');
    expect((await sent).postDataJSON()).toMatchObject({
      PurchaseReturnId: 0,
      ReturnType: 'WithRef',
      VatMode: null,
      ReturnReason: 'ZZT damaged',
      Items: [
        { PurchaseReceiveId: 7, ItemId: 11, IsFree: false, Qty: 8 },
        { PurchaseReceiveId: 8, ItemId: 11, IsFree: false, Qty: 1 },
      ],
    });
    await expect(toast(page)).toContainText('RET-ZZT saved');
    await expect(page).toHaveURL(new RegExp(`PurchaseReturnView\\?id=${FAKE_ID}`));
    await expect(page.getByText('ZZT user')).toBeVisible();
  });

  await test.step('a pending return can be edited and cancelled', async () => {
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(heading(page, 'Edit RET-ZZT')).toBeVisible();
    await qtyOf(page, 'ZZT sponge').fill('3');
    const edited = page.waitForRequest((r) => WRITES.test(r.url()));
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    expect((await edited).postDataJSON()).toMatchObject({
      PurchaseReturnId: FAKE_ID,
      ReturnType: 'WithoutRef',
      ChallanNo: 'RC-ZZT',
      Items: [{ ItemId: 21, Qty: 3, CostPrice: 100 }],
    });
    await expect(heading(page, 'RET-ZZT')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel return' }).click();
    const cancelled = page.waitForRequest((r) => WRITES.test(r.url()));
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel return' }).click();
    const request = await cancelled;
    expect(request.url()).toMatch(/CancelPurchaseReturn$/);
    expect(request.postDataJSON()).toMatchObject({ PurchaseReturnId: FAKE_ID });
    await expect(toast(page)).toContainText('RET-ZZT cancelled');
  });

  await test.step('without a GRN: only items in stock, with remarks, then another one', async () => {
    await page.goto(WITHOUT_GRN_URL);
    const search = page.getByRole('combobox', { name: 'Search items' });
    await expect(search).toBeDisabled();
    await chooseSource(page);
    await search.click();
    await expect(optionsOf(page).filter({ hasText: 'ZZT towel' })).toHaveClass(/disabled/);
    await optionsOf(page).filter({ hasText: 'ZZT sponge' }).click();
    await expect(qtyOf(page, 'ZZT sponge')).toBeFocused();
    await page.keyboard.type('6');
    await expect(lines(page).first()).toContainText('Only 5 left in stock');
    await qtyOf(page, 'ZZT sponge').fill('2');
    await page.getByLabel('Unit cost: ZZT sponge', { exact: true }).fill('120');
    await expect(lines(page).first()).toContainText('above the last cost');
    await page.getByRole('combobox', { name: 'VAT mode' }).click();
    await optionsOf(page).filter({ hasText: 'VAT added' }).click();
    await expect(netTotal(page)).toContainText('276.00');

    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.ant-form-item-explain-error')).toHaveText(['Remarks is required']);
    await page.getByLabel('Remarks').fill('ZZT');
    const sent = page.waitForRequest((r) => WRITES.test(r.url()));
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('menuitem', { name: /^Save and start another/ }).click();
    expect((await sent).postDataJSON()).toMatchObject({
      ReturnType: 'WithoutRef',
      VatMode: 2,
      Remarks: 'ZZT',
      Items: [{ ItemId: 21, IsFree: false, Qty: 2, CostPrice: 120, VatPercent: 15 }],
    });
    await expect(toast(page)).toContainText('RET-ZZT saved');
    await expect(page).toHaveURL(new RegExp(`${WITHOUT_GRN_URL}$`));
    await expect(lines(page)).toHaveCount(0);
    await expect(page.getByLabel('Remarks')).toHaveValue('');
  });
});
