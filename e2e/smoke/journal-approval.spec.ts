import { expect as baseExpect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const APPROVAL_URL = '/Accounts/JournalApproval';
const LIST = /PendingJournalVoucherLandingPasignation.*status=Pending/;
const APPROVE = /\/Accounts\/ApproveVoucherAdjustment(\?|$)/;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

interface Row {
  Code: string;
  Status: string;
  JournalVoucherHeaderId: number;
}

const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const button = (scope: Page | ReturnType<Page['locator']>, name: string) =>
  scope.getByRole('button', { name, exact: true });
const listOf = (page: Page) =>
  page
    .waitForResponse((r) => LIST.test(r.url()))
    .then(async (r) => (await r.json()).data.Items as Row[]);
const sent = (page: Page) =>
  page.waitForRequest((r) => APPROVE.test(r.url())).then((r) => r.postDataJSON());

test('Journal Approval on the real server with faked answers for approve and reject', async ({
  page,
}) => {
  let answer = { success: true, message: 'Processed successfully.', data: null };
  await page.context().route(APPROVE, (route) => route.fulfill({ json: answer }));
  await signIn(page);
  const loaded = listOf(page);
  await page.goto(APPROVAL_URL);
  const [first, second] = await loaded;
  if (!first || !second) throw new Error('The test needs two pending vouchers');

  await test.step('one voucher is approved from the list', async () => {
    await expect(rows(page).first()).toContainText(first.Code);
    await button(rows(page).first(), 'Approve').click();
    await expect(dialog(page)).toContainText(`Approve ${first.Code}?`);
    await expect(dialog(page)).toContainText('It is posted to the ledger.');
    const body = sent(page);
    const again = listOf(page);
    await button(dialog(page), 'Approve').click();
    expect(await body).toEqual([
      { JournalVoucherHeaderId: first.JournalVoucherHeaderId, Status: true, RejectReason: null },
    ]);
    await expect(toast(page)).toContainText(`${first.Code} approved`);
    await again;
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('two vouchers are approved together and the server refuses', async () => {
    for (const index of [0, 1]) await rows(page).nth(index).getByRole('checkbox').check();
    const bar = page.locator('.erp-table__bar.has-selection');
    await expect(bar).toContainText('2');
    answer = { success: false, message: 'ZZT: not enough balance.', data: null };
    await button(bar, 'Approve').click();
    await expect(dialog(page)).toContainText('Approve 2 vouchers?');
    await expect(dialog(page)).toContainText('none of them is');
    const body = sent(page);
    const again = listOf(page);
    await button(dialog(page), 'Approve').click();
    expect(await body).toEqual(
      [first, second].map(({ JournalVoucherHeaderId }) => ({
        JournalVoucherHeaderId,
        Status: true,
        RejectReason: null,
      })),
    );
    await expect(toast(page)).toContainText('ZZT: not enough balance.');
    await again;
    answer = { success: true, message: '', data: null };
  });

  await test.step('two vouchers are rejected with one reason', async () => {
    const bar = page.locator('.erp-table__bar.has-selection');
    await button(bar, 'Reject').click();
    await expect(dialog(page)).toContainText('Reject 2 vouchers');
    await button(dialog(page), 'Reject').click();
    await expect(dialog(page).getByText('Reason for rejecting is required')).toBeVisible();
    await dialog(page).getByLabel('Reason for rejecting').fill('ZZT reason');
    const body = sent(page);
    await button(dialog(page), 'Reject').click();
    expect(await body).toEqual(
      [first, second].map(({ JournalVoucherHeaderId }) => ({
        JournalVoucherHeaderId,
        Status: false,
        RejectReason: 'ZZT reason',
      })),
    );
    await expect(toast(page)).toContainText('2 vouchers rejected');
    await expect(dialog(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Clear selection' }).click();
    await expect(bar).toHaveCount(0);
  });

  await test.step('a voucher is opened and approved from its view', async () => {
    await button(rows(page).nth(1), 'View').click();
    await expect(dialog(page)).toContainText(second.Code);
    await expect(dialog(page).locator('tfoot')).toContainText('Total');
    await button(dialog(page), 'Approve').click();
    const confirm = dialog(page).filter({ hasText: `Approve ${second.Code}?` });
    const body = sent(page);
    await button(confirm, 'Approve').click();
    expect(await body).toHaveLength(1);
    await expect(toast(page)).toContainText(`${second.Code} approved`);
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('search and export', async () => {
    const found = listOf(page);
    await searchList(page, 'Search vouchers to approve', first.Code);
    expect((await found).map((row) => row.Code)).toEqual([first.Code]);
    await expect(rows(page)).toHaveCount(1);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    expect((await download).suggestedFilename()).toMatch(/^JournalApproval/);
  });
});
