import { expect as baseExpect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Procurement/PurchaseReturnApproval';
const WRITES = /\/Purchase\/(Save|Cancel|Approve|Reject)PurchaseReturn$/;
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const dialog = (page: Page) => page.getByRole('dialog');

const row = {
  PurchaseReturnId: FAKE_ID,
  PurchaseReturnCode: 'RET-ZZT',
  ReturnTypeId: 3,
  TransactionDate: '2026-01-03T00:00:00',
  SupplierId: 1,
  SupplierName: 'ZZT supplier',
  BranchId: 1,
  BranchName: 'ZZT branch',
  WarehouseId: 1,
  WarehouseName: 'ZZT warehouse',
  Remarks: 'ZZT',
  TotalQuantity: 3,
  TotalNetAmount: 300,
  Status: 'Pending',
};

test('Purchase Return Approval on the real server: every pending return is listed', async ({
  page,
}) => {
  await page.context().route(WRITES, (route) => route.abort());
  await signIn(page);
  const answer = page.waitForResponse((r) => r.url().includes('/GetPurchaseReturnApprovalList?'));
  await page.goto(LIST_URL);
  const response = await answer;
  expect(new URL(response.url()).searchParams.get('fromDate')).toBeNull();
  const { data } = await response.json();
  expect(data.Items.every((item: { Status: string }) => item.Status === 'Pending')).toBe(true);
  await expect(rows(page)).toHaveCount(data.Items.length);
  await expect(page.getByRole('button', { name: 'New return' })).toHaveCount(0);
});

test('Purchase Return Approval with faked answers: approve and reject', async ({ page }) => {
  const calls: { url: string; body: unknown }[] = [];
  let status = 'Pending';
  let refusal = '';
  await page.context().route(WRITES, (route) => {
    const request = route.request();
    calls.push({ url: request.url(), body: request.postDataJSON() });
    if (refusal) return route.fulfill({ json: { success: false, message: refusal, data: null } });
    status = request.url().includes('Approve') ? 'Approved' : 'Rejected';
    return route.fulfill({
      json: { success: true, message: '', data: { ...row, Status: status } },
    });
  });
  await page.context().route(/\/GetPurchaseReturnApprovalList\?/, (route) => {
    const Items = status === 'Pending' ? [row] : [];
    const Totals = { TotalQuantity: 3, TotalNetAmount: 300 };
    return route.fulfill({
      json: { success: true, message: '', data: { Items, Totals, TotalCount: Items.length } },
    });
  });
  await page.context().route(/\/GetPurchaseReturnById\?/, (route) =>
    route.fulfill({
      json: {
        success: true,
        message: '',
        data: {
          Header: { ...row, VatMode: 0, TotalFreeQuantity: 1, TotalNetCost: 300, Status: status },
          Items: [],
          History: [],
        },
      },
    }),
  );
  await signIn(page);

  await test.step('a refused approval keeps the return in the list', async () => {
    await page.goto(LIST_URL);
    refusal = 'Out of stock: ZZT soap';
    await rows(page).first().getByRole('button', { name: 'Approve' }).click();
    await expect(dialog(page)).toContainText('Approve RET-ZZT?');
    await expect(dialog(page)).toContainText('ZZT branch · ZZT warehouse');
    await dialog(page).getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page)).toContainText('Out of stock: ZZT soap');
    await expect(rows(page)).toHaveCount(1);
    refusal = '';
  });

  await test.step('rejecting needs a reason', async () => {
    await rows(page).first().getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Reject' }).click();
    await dialog(page).getByRole('button', { name: 'Reject' }).click();
    await expect(dialog(page)).toContainText('Reason for rejecting is required');
    expect(calls).toHaveLength(1);
    await dialog(page).getByLabel('Reason for rejecting').fill(' ZZT wrong item ');
    await dialog(page).getByRole('button', { name: 'Reject' }).click();
    await expect(toast(page)).toContainText('RET-ZZT rejected');
    await expect(rows(page)).toHaveCount(0);
    expect(calls[1]?.url).toMatch(/RejectPurchaseReturn$/);
    expect(calls[1]?.body).toMatchObject({ PurchaseReturnId: FAKE_ID, Reason: 'ZZT wrong item' });
  });

  await test.step('approve from the details', async () => {
    status = 'Pending';
    await page.goto(`${LIST_URL}View?id=${FAKE_ID}`);
    await page.getByRole('button', { name: 'Approve' }).click();
    await expect(dialog(page)).toContainText(/Stock out\s*4/);
    await dialog(page).getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page)).toContainText('RET-ZZT approved');
    await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0);
    expect(calls[2]?.url).toMatch(/ApprovePurchaseReturn$/);
    expect(calls[2]?.body).toMatchObject({ PurchaseReturnId: FAKE_ID, Reason: null });
  });
});
