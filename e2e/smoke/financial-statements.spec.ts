import { expect as baseExpect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const URL_OF = (type: string) => `/Accounts/FinancialStatements?type=${type}`;
const PERIOD = ['1 Sep 2026', '30 Dec 2026'];
const EMPTY_PERIOD = ['1 Jan 2020', '31 Jan 2020'];
const CASH = 'Cash in hand';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

type Amounts = Record<string, number>;

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const totals = (page: Page) => page.locator('.ant-table-summary');
const dialog = (page: Page) => page.getByRole('dialog').first();
const money = (value: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    value,
  );
const sumOf = (list: Amounts[], key: string) => list.reduce((sum, row) => sum + row[key]!, 0);

async function choose(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.locator('.ant-select-item-option:visible').filter({ hasText: option }).first().click();
  await expect(page.locator('.ant-select-dropdown:visible:not([class*="-leave"])')).toHaveCount(0);
}

async function setPeriod(page: Page, [from, to]: string[]) {
  await page.getByLabel('Period').first().click();
  for (const date of [from!, to!]) {
    await page.keyboard.press('Control+A');
    await page.keyboard.type(date);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('.ant-picker-range input').last()).toHaveValue(to!);
}

async function view<Answer>(page: Page, url: string): Promise<Answer> {
  const answer = page.waitForResponse((response) => response.url().includes(`/Reports/${url}?`));
  await button(page, 'View').click();
  return (await (await answer).json()) as Answer;
}

async function open(page: Page, type: string, period?: string[]) {
  await page.goto(URL_OF(type));
  await expect(page.getByText('Choose the filters and press View')).toBeVisible();
  if (period) await setPeriod(page, period);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      const sheet = document.querySelector('.erp-print');
      sessionStorage.setItem('printed', `${sheet?.className} ${sheet?.textContent}`);
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);
});

const printed = (page: Page) => page.evaluate(() => sessionStorage.getItem('printed'));

test('Ledger and trial balance on the real server agree with its answers', async ({ page }) => {
  await test.step('the ledger of every account, and the vouchers behind an amount', async () => {
    await open(page, 'ledger', PERIOD);
    const answer = await view<Amounts[]>(page, 'GetLedgerReport');
    const moved = answer.filter((row) => row.numOpening || row.numDebit || row.numCredit);
    await expect(page.locator('.erp-table__range')).toContainText(`of ${moved.length}`);
    await expect(totals(page)).toContainText(money(sumOf(moved, 'numDebit')));

    const cash = moved.find((row) => String(row.strName) === CASH)!;
    await rows(page)
      .filter({ hasText: CASH })
      .getByRole('button', { name: /Closing/ })
      .click();
    await expect(dialog(page)).toContainText(`Ledger of ${CASH}`);
    await expect(dialog(page).locator('.ant-table-summary')).toContainText(money(cash.numClosing!));
    await dialog(page).locator('tbody .erp-linkbtn').first().click();
    await expect(page.getByRole('dialog')).toHaveCount(2);
  });

  await test.step('the trial balance balances, folds and prints what is shown', async () => {
    await open(page, 'trial');
    const answer = await view<Amounts[]>(page, 'GetTrialBalanceReportSp');
    const debit = answer.reduce((sum, row) => sum + Math.max(row.numDebit! - row.numCredit!, 0), 0);
    await expect(totals(page).getByText(money(debit), { exact: true })).toHaveCount(2);
    await expect(rows(page).filter({ hasText: CASH }).first()).toBeVisible();

    await choose(page, 'Detail', 'Groups only');
    await expect(rows(page).filter({ hasText: CASH })).toHaveCount(0);
    const groups = await rows(page).count();
    await rows(page).first().getByRole('button', { expanded: false }).click();
    expect(await rows(page).count()).toBeGreaterThan(groups);
    await expect(rows(page).filter({ hasText: 'Total assets' })).toHaveCount(1);

    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Trial balance');
    expect(await printed(page)).toContain('Grand total');
    expect(await printed(page)).not.toContain(CASH);
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^TrialBalance_\d{8}\.xlsx$/);
  });

  await test.step('opening and closing, by branch and by month', async () => {
    await choose(page, 'View by', 'Opening and closing');
    await setPeriod(page, PERIOD);
    const answer = await view<Amounts[]>(page, 'GetTrialBalanceReportSp');
    await expect(totals(page)).toContainText(money(sumOf(answer, 'numCredit')));

    await choose(page, 'View by', 'By branch');
    await view(page, 'GetTrialBalanceReportBranchWise');
    await choose(page, 'Detail', 'Every account');
    await expect(page.getByRole('columnheader', { name: 'Branch' })).toBeVisible();

    await choose(page, 'View by', 'By month');
    await view(page, 'GetTrialBalanceMonthlyPivot');
    await expect(page.getByRole('columnheader', { name: 'Oct 2026 Debit' })).toHaveCount(1);
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('is-landscape Prince');
  });
});

test('Income statement and balance sheet on the real server', async ({ page }) => {
  await test.step('the income statement in its four views', async () => {
    await open(page, 'income', PERIOD);
    const income = await view<Amounts>(page, 'GetIncomeStatement');
    await expect(totals(page)).toContainText(money(income.netIncome!));
    await expect(rows(page).filter({ hasText: 'Gross income (A)' })).toContainText(
      money(income.grossProfit!),
    );

    await choose(page, 'View by', 'By branch');
    await view(page, 'GetIncomeStatementBranchWise');
    await expect(totals(page)).toContainText(money(income.netIncome!));

    await choose(page, 'View by', 'Compare with earlier periods');
    await view(page, 'ComperativeIncomeStatement');
    await expect(page.getByRole('columnheader', { name: /^Before previous/ })).toBeVisible();

    await choose(page, 'View by', 'By month');
    await view(page, 'ComperativeIncomeStatementMonthWise');
    await expect(page.getByRole('columnheader', { name: 'Sep 2026' })).toHaveCount(1);
  });

  await test.step('the balance sheet', async () => {
    await open(page, 'balance', PERIOD);
    const sheet = await view<{ totalAssets: number }>(page, 'BalanceSheetReport');
    await expect(rows(page).filter({ hasText: 'Total assets' })).toContainText(
      money(sheet.totalAssets),
    );
    await expect(totals(page)).toContainText(money(sheet.totalAssets));
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  await test.step('a period without vouchers', async () => {
    await open(page, 'ledger', EMPTY_PERIOD);
    await view(page, 'GetLedgerReport');
    await expect(page.getByText('Nothing found')).toBeVisible();
    await expect(button(page, 'Print')).toBeDisabled();
  });
});

test('Filters that belong together, a failed report and the ledger of a supplier', async ({
  page,
}) => {
  await test.step('an account is needed for its partners', async () => {
    await open(page, 'ledger', PERIOD);
    await choose(page, 'Ledger of', 'Partners of an account');
    await button(page, 'View').click();
    await expect(page.getByText('Account is required')).toBeVisible();
    await choose(page, 'Account', 'Accounts payable');
    const answer = page.waitForRequest(/GetLedgerReport\?.*typeId=9.*chartOfAccId=13/);
    await button(page, 'View').click();
    await answer;
  });

  await test.step('a refused report shows the message of the server and a retry', async () => {
    await open(page, 'balance');
    await page
      .context()
      .route(/\/BalanceSheetReport\?/, (route) =>
        route.fulfill({ status: 500, body: 'ZZT refused' }),
      );
    await button(page, 'View').click();
    await expect(page.getByText('ZZT refused')).toBeVisible();
    await page.context().unroute(/\/BalanceSheetReport\?/);
    await button(page, 'Try again').click();
    await expect(rows(page).first()).toBeVisible();
  });

  await test.step('the payment ledger of a supplier', async () => {
    await page.goto('/SystemSetup/SupplierProfile');
    await rows(page).first().click();
    await button(page, 'Open').click();
    const asked = page.waitForRequest(/GetPartyLedgerReport\?.*typeId=2/);
    await button(page, 'Payment ledger').click();
    await asked;
    await expect(dialog(page)).toContainText('Ledger of');
    await expect(dialog(page)).toContainText('Opening balance');
  });
});
