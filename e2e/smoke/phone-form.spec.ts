import { expect as baseExpect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const FINAL = /\/Purchase\/(SavePurchaseReceive|ReceivePurchaseReceiveDraft)$/;
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('a form on a phone: tabs, sheets, the item table and the error bar', async ({ page }) => {
  const sheets = page.locator('.erp-sheet:visible');
  const sheet = sheets.last();
  const tab = (name: RegExp) => page.locator('.erp-ftabs').getByRole('button', { name });
  const problems = page.locator('.erp-fbar').getByRole('alert');
  const rows = page.locator('.erp-brief tbody tr');

  const choose = async (label: string, option: string | RegExp = '') => {
    const open = await sheets.count();
    await page.getByRole('combobox', { name: label }).last().click();
    const found = page.getByRole('option').filter({ hasText: option }).first();
    await expect(found).toBeVisible();
    await found.click();
    await expect(sheets).toHaveCount(open);
  };

  const data = {
    PurchaseReceiveId: FAKE_ID,
    PurchaseReceiveCode: 'GRN-ZZT',
    Status: 'Received',
  };
  await page
    .context()
    .route(FINAL, (route) => route.fulfill({ json: { success: true, message: '', data } }));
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
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheets).toHaveCount(0);
    await expect(tab(/^Items \(1\)/)).toBeVisible();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('150.00');
    await expect(problems).toHaveCount(0);
  });

  await test.step('a tap on a row opens it for editing', async () => {
    await rows.first().getByRole('button').first().click();
    await sheet.getByLabel(/^Qty/).fill('4');
    await sheet.getByRole('button', { name: 'Done' }).click();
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
