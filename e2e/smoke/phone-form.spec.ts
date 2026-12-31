import { expect as baseExpect, test } from '@playwright/test';
import { fake, PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use(PHONE);

test('Purchase Receive on a phone: tabs, sheets, the item table and the error bar', async ({
  page,
}) => {
  const { sheet, tab, problems, rows, choose, closeSheet } = phoneForm(page);
  const FINAL = /\/Purchase\/(SavePurchaseReceive|ReceivePurchaseReceiveDraft)$/;
  await fake(page, FINAL, {
    PurchaseReceiveId: FAKE_ID,
    PurchaseReceiveCode: 'GRN-ZZT',
    Status: 'Received',
  });
  await page.context().route(/\/Purchase\/SavePurchaseReceiveDraft$/, (route) => route.abort());
  await signIn(page);
  await page.goto('/Procurement/PurchaseReceiveCreate');
  await expect(tab(/^Details/)).toHaveAttribute('aria-current', 'true');

  await test.step('the bar counts the errors and opens the tab of each one', async () => {
    await page.getByRole('button', { name: 'Receive', exact: true }).click();
    await expect(problems).toContainText('1. Supplier is required');
    await expect(tab(/^Items \(0\)/)).toContainText('1');
    await problems.getByRole('button', { name: 'Previous problem' }).click();
    await expect(problems).toContainText('Add at least one item');
    await expect(tab(/^Items/)).toHaveAttribute('aria-current', 'true');
    await problems.getByRole('button', { name: 'Next problem' }).click();
    await expect(tab(/^Details/)).toHaveAttribute('aria-current', 'true');
  });

  await test.step('fields are chosen in a sheet from the bottom', async () => {
    await choose('Supplier');
    await choose('Branch');
    await choose('Warehouse');
    await choose('Payment type', /cash/i);
    await page.getByLabel('Challan no.').fill('ZZT');
    await expect(problems).toContainText('1. Add at least one item');
  });

  await test.step('the add sheet stays open for the next item', async () => {
    await tab(/^Items/).click();
    await page.getByRole('button', { name: 'Add item' }).click();
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(sheet).toContainText('Item is required');
    await choose('Item');
    await sheet.getByLabel(/^Qty/).fill('3');
    await sheet.getByLabel(/^Unit cost/).fill('50');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(sheet.getByRole('status')).toContainText('added');
    await closeSheet();
    await expect(tab(/^Items \(1\)/)).toBeVisible();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('150.00');
    await expect(problems).toHaveCount(0);
  });

  await test.step('a tap on a row opens it for editing', async () => {
    await rows.first().getByRole('button').first().click();
    await sheet.getByLabel(/^Qty/).fill('4');
    await closeSheet();
    await expect(rows.first()).toContainText('200.00');
  });

  await test.step('receive asks first, then sends the purchase', async () => {
    await page.getByRole('button', { name: 'Receive', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('cannot be edited or deleted');
    const sent = page.waitForRequest((request) => FINAL.test(request.url()));
    await dialog.getByRole('button', { name: 'Receive' }).click();
    expect((await sent).postDataJSON()).toMatchObject({
      ChallanNo: 'ZZT',
      Items: [{ Qty: 4, CostPrice: 50 }],
    });
    await expect(page).toHaveURL(new RegExp(`PurchaseReceiveView\\?id=${FAKE_ID}`));
  });
});

test('Purchase Return on a phone: choose the qty of a GRN line, or add an item', async ({
  page,
}) => {
  const { sheet, tab, problems, rows, button, choose, closeSheet } = phoneForm(page);
  const SAVE = /\/Purchase\/SavePurchaseReturn$/;
  const line = {
    PurchaseReceiveId: 7,
    GrnCode: 'GRN-ZZT-7',
    GrnDate: '2026-01-02T00:00:00',
    GrnVatMode: 0,
    ItemId: 11,
    ItemCode: 'ZZT-11',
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
    GrnLineDiscount: 0,
    GrnLineVat: 0,
    GrnLineOtherCost: 0,
  };
  await fake(page, SAVE, { PurchaseReturnId: FAKE_ID, PurchaseReturnCode: 'RET-ZZT' });
  await fake(page, /\/GetPurchaseReturnableLines\?/, [line]);
  await signIn(page);

  await test.step('with a GRN the lines are there and a tap sets the qty', async () => {
    await page.goto('/Procurement/PurchaseReturnCreate');
    for (const label of ['Supplier', 'Branch', 'Warehouse']) await choose(label);
    await button('Save').click();
    await expect(problems).toContainText('Enter a return qty on at least one line');
    await expect(tab(/^Items/)).toHaveAttribute('aria-current', 'true');
    await rows.first().click();
    await sheet
      .getByLabel(/^Return qty/)
      .first()
      .fill('9');
    await expect(sheet).toContainText('Only 8 can still be returned');
    await sheet
      .getByLabel(/^Return qty/)
      .first()
      .fill('3');
    await closeSheet();
    await expect(rows.first()).toContainText('3');
    await expect(tab(/^Items \(1\)/)).toBeVisible();
    await expect(page.locator('.erp-totals')).toContainText('300.00');
  });

  await test.step('Save sends the chosen line', async () => {
    const sent = page.waitForRequest(SAVE);
    await button('Save').click();
    expect((await sent).postDataJSON().Items).toMatchObject([{ ItemId: 11, Qty: 3 }]);
  });

  await test.step('without a GRN an item is added in the sheet', async () => {
    await page.goto('/Procurement/PurchaseReturnCreateWithoutRef');
    for (const label of ['Supplier', 'Branch', 'Warehouse']) await choose(label);
    await tab(/^Items/).click();
    await page.getByRole('button', { name: 'Add item' }).click();
    await choose('Item');
    await sheet.getByLabel(/^Return qty/).fill('1');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await closeSheet();
    await expect(rows).toHaveCount(1);
  });
});

test('Stock Adjustment on a phone: add, count the next item and send', async ({ page }) => {
  const { sheet, tab, problems, rows, button, choose, closeSheet } = phoneForm(page);
  const SAVE = /\/Inventory\/SaveItemDispose$/;
  await fake(page, SAVE, { ItemDisposeId: FAKE_ID, ItemDisposeCode: 'IA-ZZT' });
  await signIn(page);
  await page.goto('/Inventory/StockAdjustmentCreate');
  for (const label of ['Branch', 'Warehouse']) await choose(label);

  await tab(/^Items/).click();
  await page.getByRole('button', { name: 'Add item' }).click();
  await choose('Item');
  await sheet.getByRole('button', { name: 'Add', exact: true }).click();
  await closeSheet();
  await expect(rows).toHaveCount(1);

  await page.getByRole('button', { name: 'Next to count' }).click();
  await sheet
    .getByLabel(/^Physical stock/)
    .first()
    .fill('123456');
  await closeSheet();
  await expect(page.getByText('1 of 1 counted')).toBeVisible();

  await button('Save').click();
  await expect(problems).toContainText('1. Remarks is required');
  await expect(tab(/^Details/)).toHaveAttribute('aria-current', 'true');
  await page.getByLabel('Remarks').fill('ZZT');
  const sent = page.waitForRequest(SAVE);
  await button('Save').click();
  expect((await sent).postDataJSON()).toMatchObject({ Remarks: 'ZZT', Items: [{ Qty: 123456 }] });
});
