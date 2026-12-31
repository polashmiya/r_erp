import { expect as baseExpect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Inventory/ItemDisposeApproval';
const ADJUSTMENT_URL = '/Inventory/StockAdjustmentApproval';
const WRITES = /\/Inventory\/((Save|Delete|Approve|Reject)ItemDispose|SendItemDisposeToReview)$/;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const dialog = (page: Page) => page.getByRole('dialog');

const dispose = {
  ItemDisposeId: 999999991,
  AdjustmentTypeId: 29,
  Code: 'ID-ZZT',
  TransactionDate: '2026-01-03T00:00:00',
  Status: 'Pending',
  BranchId: 1,
  BranchName: 'ZZT branch',
  WarehouseId: 1,
  WarehouseName: 'ZZT warehouse',
  Remarks: 'ZZT broken',
  ReviewComment: null as string | null,
  TotalItems: 1,
  TotalQty: 2,
  TotalCost: 200,
  TotalSales: 300,
  TotalUpDownQty: -2,
  TotalUpDownCost: -200,
  TotalUpDownSales: -300,
  CanSendToReview: true,
  CanApprove: true,
};
const adjustment = {
  ...dispose,
  ItemDisposeId: 999999992,
  AdjustmentTypeId: 28,
  Code: 'IA-ZZT',
  TotalQty: 9,
  TotalSystemStock: 5,
  TotalPhysicalStock: 9,
  TotalUpDownQty: 4,
  TotalUpDownCost: 400,
  TotalUpDownSales: 600,
};
const line = {
  ItemDisposeDetailsId: 1,
  ItemId: 21,
  ItemCode: 'ZZT-21',
  Barcode: null,
  ItemName: 'ZZT sponge',
  UomName: 'PCS',
  AverageCostPrice: 100,
  SalesPrice: 150,
  CurrentStock: 6,
  PendingQty: 0,
  SystemStock: 5,
  PhysicalQty: 9,
  UpDownQty: 4,
  UpDownCost: 400,
  UpDownSales: 600,
};

test('Dispose Approval on the real server: every record that waits is listed', async ({ page }) => {
  await page.context().route(WRITES, (route) => route.abort());
  await signIn(page);
  const answer = page.waitForResponse((r) => r.url().includes('/GetItemDisposeApprovalList?'));
  await page.goto(LIST_URL);
  const response = await answer;
  const params = new URL(response.url()).searchParams;
  expect(params.get('adjustmentTypeId')).toBe('0');
  expect(params.get('fromDate')).toBeNull();
  const { data } = await response.json();
  expect(data.Items.every((item: { CanApprove: boolean }) => item.CanApprove)).toBe(true);
  await expect(rows(page)).toHaveCount(data.Items.length);

  const filtered = page.waitForResponse(/ApprovalList\?.*adjustmentTypeId=28/);
  await page.goto(`${LIST_URL}?adjustmentTypeId=28`);
  const adjustments = (await (await filtered).json()).data;
  await expect(rows(page)).toHaveCount(adjustments.Items.length);
});

test('Stock Adjustment Approval lists and opens adjustments only', async ({ page }) => {
  await page.context().route(WRITES, (route) => route.abort());
  await page.context().route(/\/GetItemDisposeById\?/, (route) =>
    route.fulfill({
      json: { success: true, data: { Header: adjustment, Items: [line], History: [] } },
    }),
  );
  await signIn(page);
  const answer = page.waitForResponse((r) => r.url().includes('/GetItemDisposeApprovalList?'));
  await page.goto(ADJUSTMENT_URL);
  const response = await answer;
  expect(new URL(response.url()).searchParams.get('adjustmentTypeId')).toBe('28');
  const { data } = await response.json();
  await expect(rows(page)).toHaveCount(data.Items.length);

  await page.goto(`${ADJUSTMENT_URL}View?id=${adjustment.ItemDisposeId}`);
  await expect(page.getByRole('heading', { name: adjustment.Code, level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Approve' })).toBeVisible();
  await page.getByRole('button', { name: 'Reject' }).click();
  await dialog(page).getByLabel('Reason for rejecting').fill('ZZT counted wrong');
  await page
    .context()
    .route(/\/RejectItemDispose$/, (route) =>
      route.fulfill({ json: { success: true, message: '', data: {} } }),
    );
  await dialog(page).getByRole('button', { name: 'Reject' }).click();
  await expect(toast(page)).toContainText('IA-ZZT rejected');
});

test('Dispose Approval with faked answers: review, approve and reject', async ({ page }) => {
  const calls: { url: string; body: unknown }[] = [];
  let waiting = [dispose, adjustment];
  let refusal = '';
  await page.context().route(WRITES, (route) => {
    const request = route.request();
    const body = request.postDataJSON() as { ItemDisposeId: number; Comment: string | null };
    calls.push({ url: request.url(), body });
    if (refusal)
      return route.fulfill({ status: 400, json: { success: false, message: refusal, data: null } });
    waiting = request.url().endsWith('ToReview')
      ? waiting.map((row) =>
          row.ItemDisposeId === body.ItemDisposeId
            ? { ...row, Status: 'In Review', ReviewComment: body.Comment, CanSendToReview: false }
            : row,
        )
      : waiting.filter((row) => row.ItemDisposeId !== body.ItemDisposeId);
    return route.fulfill({ json: { success: true, message: '', data: {} } });
  });
  await page.context().route(/\/GetItemDisposeApprovalList\?/, (route) =>
    route.fulfill({
      json: { success: true, data: { Items: waiting, TotalCount: waiting.length } },
    }),
  );
  await page.context().route(/\/GetItemDisposeById\?/, (route) => {
    const done = { ...adjustment, Status: 'Approved', CanApprove: false, CanSendToReview: false };
    const Header = waiting.find((row) => row.AdjustmentTypeId === 28) ?? done;
    return route.fulfill({
      json: { success: true, data: { Header, Items: [line], History: [] } },
    });
  });
  await signIn(page);
  await page.goto(LIST_URL);
  const row = (code: string) => rows(page).filter({ hasText: code });

  await test.step('both kinds are listed with what they change', async () => {
    await expect(rows(page)).toHaveCount(2);
    await expect(row('ID-ZZT')).toContainText('-2');
    await expect(row('IA-ZZT')).toContainText('Stock Adjustment');
    await expect(row('IA-ZZT')).toContainText('+4');
  });

  await test.step('a record is sent to review, with a comment or without', async () => {
    await row('ID-ZZT').getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Send to review' }).click();
    await dialog(page).getByLabel('Review comment').fill(' ZZT count again ');
    await dialog(page).getByRole('button', { name: 'Send to review' }).click();
    await expect(toast(page)).toContainText('ID-ZZT sent to review');
    await expect(row('ID-ZZT')).toContainText('In review');
    await expect(row('ID-ZZT')).toContainText('ZZT count again');
    expect(calls[0]?.url).toMatch(/SendItemDisposeToReview$/);
    expect(calls[0]?.body).toMatchObject({
      ItemDisposeId: dispose.ItemDisposeId,
      Comment: 'ZZT count again',
    });
  });

  await test.step('a refused approval keeps the dialog and the record', async () => {
    refusal = 'Out of stock: ZZT sponge';
    await row('ID-ZZT').getByRole('button', { name: 'Approve' }).click();
    await expect(dialog(page)).toContainText('Approve ID-ZZT?');
    await expect(dialog(page)).toContainText('ZZT branch · ZZT warehouse');
    await expect(dialog(page)).toContainText('booked as a loss');
    await dialog(page).getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page)).toContainText('Out of stock: ZZT sponge');
    await expect(dialog(page)).toBeVisible();
    refusal = '';
    await dialog(page).getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('rejecting needs a reason', async () => {
    await row('ID-ZZT').getByRole('button', { name: 'More actions' }).click();
    await expect(page.getByRole('menuitem', { name: 'Send to review' })).toHaveCount(0);
    await page.getByRole('menuitem', { name: 'Reject' }).click();
    await expect(dialog(page)).toContainText('Rejecting is final');
    await dialog(page).getByRole('button', { name: 'Reject' }).click();
    await expect(dialog(page)).toContainText('Reason for rejecting is required');
    expect(calls).toHaveLength(2);
    await dialog(page).getByLabel('Reason for rejecting').fill('ZZT not broken');
    await dialog(page).getByRole('button', { name: 'Reject' }).click();
    await expect(toast(page)).toContainText('ID-ZZT rejected');
    await expect(rows(page)).toHaveCount(1);
    expect(calls[2]?.url).toMatch(/RejectItemDispose$/);
    expect(calls[2]?.body).toMatchObject({ Comment: 'ZZT not broken' });
  });

  await test.step('a stock adjustment is approved from its details', async () => {
    await row('IA-ZZT').getByRole('button', { name: 'View', exact: true }).click();
    await expect(page.locator('tbody')).toContainText('Now 6');
    await page.getByRole('button', { name: 'Approve' }).click();
    await expect(dialog(page)).toContainText('set to the counted quantity');
    await dialog(page).getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page)).toContainText('IA-ZZT approved');
    await expect(page.getByRole('button', { name: 'Approve' })).toHaveCount(0);
    expect(calls[3]?.url).toMatch(/ApproveItemDispose$/);
    expect(calls[3]?.body).toMatchObject({
      ItemDisposeId: adjustment.ItemDisposeId,
      Comment: null,
    });
  });
});
