import { expect as baseExpect, test, type Page } from '@playwright/test';
import { filterChip, searchList, viewList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Accounts/BankAccountSetup';
const WRITES = /\/Accounts\/(CreateBankAccount|EditBankAccount|CreateBankBranch)(\?|$)/;
const OVERDRAFT = 'Bank Overdraft (OD) Account';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const optionsOf = (page: Page) =>
  page.locator('.ant-select-dropdown:visible .ant-select-item-option');
const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const answerOf = (page: Page, url: RegExp) =>
  page.waitForResponse((r) => url.test(r.url())).then((r) => r.json());

async function choose(page: Page, label: string, text: string) {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  await field.fill(text);
  await optionsOf(page).filter({ hasText: text }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

test('Bank Account on the real server: list, filters, statement and print', async ({ page }) => {
  await page.context().route(WRITES, (route) => route.abort());
  await page.addInitScript(() => {
    window.print = () => {
      sessionStorage.setItem('printed', document.querySelector('.erp-print')?.textContent ?? '');
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);
  const list = answerOf(page, /GetBankAccountList.*pageSize=25/);
  await page.goto(LIST_URL);
  const accounts = (await list).data.Items as Record<string, string | number>[];

  await test.step('the list, its search, type filter and export', async () => {
    await expect(rows(page)).toHaveCount(accounts.length);
    await expect(rows(page).first()).toContainText(String(accounts[0]!.BankAccountNumber));
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    expect((await download).suggestedFilename()).toMatch(/^BankAccounts_\d{8}\.xlsx$/);

    const typed = answerOf(page, /GetBankAccountList.*pageSize=25.*bankAccountTypeId=8/);
    await page.goto(`${LIST_URL}?bankAccountTypeId=8`);
    await expect(rows(page)).toHaveCount((await typed).data.Items.length);
    await page.goto(LIST_URL);
    await expect(rows(page)).toHaveCount(accounts.length);
    await searchList(page, 'Search bank accounts', 'ZZT nothing');
    await expect(rows(page)).toHaveCount(0);
  });

  await test.step('the statement follows the server and the dates', async () => {
    const details = answerOf(page, /GetBankAccountDetails/);
    await page.goto('/Accounts/BankAccountView?id=2');
    const { Transactions, BankAccount } = (await details).data;
    await expect(page.getByText(BankAccount.BankAccountNumber).first()).toBeVisible();
    await expect(page.getByText(`of ${Transactions.length}`)).toBeVisible();
    await expect(rows(page).first()).toContainText(Transactions[0].SubLedgerCode);
    await expect(page.locator('tfoot')).toContainText('Total');

    await page.getByRole('button', { name: 'Print' }).click();
    const printed = () => page.evaluate(() => sessionStorage.getItem('printed'));
    await expect.poll(printed).toMatch(/Bank Account Statement.*All dates.*Closing balance/);

    const filtered = answerOf(page, /GetBankAccountDetails.*fromDate=2020-01-01/);
    await filterChip(page, 'Date').click();
    const dates = page.getByRole('dialog', { name: 'Date', exact: true });
    await dates.getByLabel('From').fill('1 Jan 2020');
    await page.keyboard.press('Enter');
    await dates.getByLabel('To').fill('31 Jan 2020');
    await page.keyboard.press('Enter');
    await viewList(page);
    expect((await filtered).data.Transactions).toEqual([]);
    await expect(page.getByText('Nothing was posted to this account')).toBeVisible();
  });

  await test.step('an unknown account', async () => {
    await page.goto('/Accounts/BankAccountEdit?id=999999999');
    await expect(page.getByText('Bank account not found')).toBeVisible();
  });
});

test('Bank Account with faked writes: create, new branch, overdraft, status and refusal', async ({
  page,
}) => {
  const branches = [{ Id: 901, Name: 'ZZT MAIN', Code: '000901' }];
  let refuse = false;
  await page
    .context()
    .route(/\/GetBankBranchList\?/, (route) =>
      route.fulfill({ json: { success: true, message: '', data: branches } }),
    );
  await page.context().route(WRITES, (route) => {
    const body = route.request().postDataJSON();
    if (route.request().url().includes('CreateBankBranch')) {
      branches.push({ Id: 902, Name: body.BankBranchName, Code: body.RoutingNo });
      return route.fulfill({ json: { success: true, message: '', data: branches.at(-1) } });
    }
    return route.fulfill({
      json: refuse
        ? { success: false, message: 'ZZT refused' }
        : { success: true, message: '', data: { ...body, BankAccountId: 999 } },
    });
  });
  const sent = (url: string) =>
    page.waitForRequest((r) => r.url().includes(url)).then((r) => r.postDataJSON());

  await signIn(page);
  await page.goto('/Accounts/BankAccountCreate');

  await test.step('required fields, then a new branch for the chosen bank', async () => {
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-form-item-explain-error')).toHaveCount(5);
    await page.getByLabel('Account name').fill('ZZT account');
    await page.getByLabel('Account number').fill(' ZZT-1 ');
    await choose(page, 'Bank', 'AB BANK LTD PLC');
    await expect(page.getByText('Short name: ABBL')).toBeVisible();
    await page.getByRole('button', { name: 'New bank branch' }).click();
    await dialog(page).getByLabel('Bank branch').fill('ZZT EAST');
    await dialog(page).getByLabel('Routing number').fill('000902');
    const branch = sent('CreateBankBranch');
    await dialog(page).getByRole('button', { name: 'Create' }).click();
    expect(await branch).toMatchObject({ BankId: 3, BankBranchName: 'ZZT EAST', District: null });
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.locator('.ant-select', { hasText: 'ZZT EAST' })).toBeVisible();
  });

  await test.step('a normal account needs no ledger, an overdraft needs one and a limit', async () => {
    await choose(page, 'Account type', 'Current Account');
    await expect(page.getByText('made and named automatically')).toBeVisible();
    await expect(page.getByLabel('General ledger')).toHaveCount(0);
    await choose(page, 'Account type', OVERDRAFT);
    await page.getByLabel('Limit amount').fill('0');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('General ledger is required')).toBeVisible();
    await expect(page.getByText('The limit must be more than 0')).toBeVisible();
    await choose(page, 'General ledger', 'Petty Cash');
    await page.getByLabel('Limit amount').fill('5000');
    const account = sent('CreateBankAccount');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    expect(await account).toMatchObject({
      BankAccHolderName: 'ZZT account',
      BankAccountNumber: 'ZZT-1',
      BankId: 3,
      BankBranchId: 902,
      BankAccountTypeId: 8,
      LimitAmount: 5000,
      IsActive: true,
      Signatory: null,
    });
    await expect(toast(page)).toContainText('“ZZT account” created');
    await expect(page).toHaveURL(new RegExp(LIST_URL));
  });

  await test.step('the status switch sends the whole account with its new status', async () => {
    const first = rows(page).first();
    const change = page.waitForRequest(/EditBankAccount\?id=/);
    await first.getByRole('switch').click();
    const body = (await change).postDataJSON();
    expect(body.IsActive).toBe(false);
    expect(body.ChartOfAccId).toBeGreaterThan(0);
    expect(body.BankAccountNumber).not.toBe('');
    await expect(toast(page)).toContainText('deactivated');
  });

  await test.step('a refused edit keeps the form open', async () => {
    refuse = true;
    await rows(page).first().getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Signatory').fill('ZZT person');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(toast(page)).toContainText('ZZT refused');
    await expect(page.getByLabel('Signatory')).toHaveValue('ZZT person');
  });
});
