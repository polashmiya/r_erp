import { expect as baseExpect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Accounts/ChartOfAccountsSetup';
const WRITES = /\/Accounts\/(Create|Edit|Set|Delete)/;
const BANK_CATEGORY = 'Cash at bank';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const rowOf = (page: Page, name: string) => rows(page).filter({ hasText: name });
const nameField = (page: Page) => page.getByRole('textbox', { name: 'Account Name' });
const codeField = (page: Page) => page.getByRole('textbox', { name: 'Code', exact: true });

async function openChart(page: Page) {
  await page.goto(LIST_URL);
  await expect(rowOf(page, 'Current Assets').first()).toBeVisible();
}

async function run(page: Page, name: string, action: string) {
  await rowOf(page, name).getByRole('button', { name: action, exact: true }).click();
}

async function add(page: Page, parent: string, action: string, name: string) {
  await run(page, parent, action);
  await nameField(page).fill(name);
  await dialog(page).getByRole('button', { name: 'Create', exact: true }).click();
  await expect(toast(page)).toContainText(`“${name}” created`);
  await expect(dialog(page)).toHaveCount(0);
}

async function remove(page: Page, name: string) {
  await run(page, name, 'Delete');
  await dialog(page).getByRole('button', { name: 'Delete' }).click();
}

test('A class, a category and an account on the real server: create, edit, status, delete', async ({
  page,
}) => {
  const own = testCode();
  const cls = `${own} class`;
  const category = `${own} category`;
  const account = `${own} account`;

  await signIn(page);
  await openChart(page);

  await test.step('create one under the other', async () => {
    const group = rows(page).filter({ hasText: 'Expense' }).filter({ hasText: /Group/ });
    await group.getByRole('button', { name: 'Add class' }).click();
    await expect(dialog(page)).toContainText('Leave blank to use the next code');
    await nameField(page).fill(cls);
    await codeField(page).fill(own);
    await dialog(page).getByRole('button', { name: 'Create', exact: true }).click();
    await expect(toast(page)).toContainText(`“${cls}” created`);
    await expect(dialog(page)).toHaveCount(0);
    await searchList(page, 'Search accounts', own);
    await add(page, cls, 'Add category', category);
    await expect(rowOf(page, category)).toContainText(`${own}01`);
    await add(page, category, 'Add chart of account', account);
    await expect(rowOf(page, account)).toContainText(`${own}01001`);
    await expect(rowOf(page, account)).toContainText('Active');
  });

  await test.step('edit: a class only by code, an account in full', async () => {
    await run(page, cls, 'Edit');
    await expect(nameField(page)).toBeDisabled();
    await expect(dialog(page)).toContainText('Class names are fixed');
    await codeField(page).fill(`${own}C`);
    await dialog(page).getByRole('button', { name: 'Save changes' }).click();
    await expect(rowOf(page, cls)).toContainText(`${own}C`);

    await run(page, account, 'Edit');
    await expect(page.getByRole('combobox', { name: 'Category' })).toBeVisible();
    await nameField(page).fill(`${account} 2`);
    await codeField(page).fill(`${own}A`);
    await dialog(page).getByRole('button', { name: 'Save changes' }).click();
    await expect(rowOf(page, `${account} 2`)).toContainText(`${own}A`);
  });

  await test.step('a category takes its accounts along when it is switched off', async () => {
    await rowOf(page, category).getByRole('switch', { name: 'Deactivate' }).click();
    await expect(dialog(page)).toContainText('becomes inactive too');
    await dialog(page).getByRole('button', { name: 'Deactivate' }).click();
    await expect(rowOf(page, category)).toContainText('Inactive');
    await expect(rowOf(page, account)).toContainText('Inactive');
    await expect(
      rowOf(page, category).getByRole('button', { name: 'Add chart of account' }),
    ).toHaveCount(0);
    await rowOf(page, account).getByRole('switch', { name: 'Activate' }).click();
    await expect(rowOf(page, account)).not.toContainText('Inactive');
  });

  await test.step('delete from the bottom up', async () => {
    await remove(page, cls);
    await expect(toast(page)).toContainText('has existing categories');
    await expect(dialog(page)).toHaveCount(0);
    for (const name of [account, category, cls]) {
      await remove(page, name);
      await expect(rowOf(page, name)).toHaveCount(0);
    }
  });
});

test('Chart with faked writes: folding, filters, export, print and locked rows', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.print = () => undefined;
  });
  const sent: string[] = [];
  await page.context().route(WRITES, (route) => {
    sent.push(new URL(route.request().url()).pathname.split('/').at(-1)!);
    return route.fulfill({ json: { success: false, message: 'ZZT refused' } });
  });

  await signIn(page);
  await openChart(page);
  const all = await rows(page).count();

  await test.step('fold and unfold', async () => {
    await button(page, 'Collapse all').click();
    await expect(rows(page)).toHaveCount(8);
    await rows(page).first().getByRole('button', { name: 'Current Assets' }).click();
    await expect(rowOf(page, 'Cash and cash equivalent')).toBeVisible();
    await expect(rowOf(page, BANK_CATEGORY)).toHaveCount(0);
    await button(page, 'Expand all').click();
    await expect(rows(page)).toHaveCount(all);
  });

  await test.step('a search keeps the parents of what it finds', async () => {
    await searchList(page, 'Search accounts', 'cash in hand');
    await expect(rows(page)).toHaveCount(4);
    await expect(rows(page).first()).toContainText('Current Assets');
    await expect(rows(page).last()).toContainText('Cash in hand');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^ChartOfAccounts_\d{8}\.xlsx$/);
    await button(page, 'Print').click();
    await expect(page.locator('.erp-print tbody tr')).toHaveCount(4);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('.erp-print')).toHaveCount(0);
  });

  await test.step('bank and system rows change by code only', async () => {
    await searchList(page, 'Search accounts', BANK_CATEGORY);
    await expect(rowOf(page, 'Cash in hand')).toHaveCount(0);
    const bank = rows(page).nth(3);
    await expect(rowOf(page, BANK_CATEGORY).getByRole('button', { name: 'Add' })).toHaveCount(0);
    await expect(bank.getByRole('button', { name: 'Delete' })).toHaveCount(0);
    await expect(bank.getByRole('switch')).toHaveCount(0);
    await bank.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(dialog(page)).toContainText('The name comes from Bank Account');
    await expect(nameField(page)).toBeDisabled();
    await codeField(page).fill('');
    await dialog(page).getByRole('button', { name: 'Save changes' }).click();
    await expect(dialog(page)).toContainText('Code is required');
    expect(sent).toEqual([]);
    await codeField(page).fill('ZZT');
    const request = page.waitForRequest(/EditExpenseHead/);
    await dialog(page).getByRole('button', { name: 'Save changes' }).click();
    expect((await request).postDataJSON()).toMatchObject({
      ChartOfAccName: null,
      ChartOfAccCode: 'ZZT',
    });
    await expect(toast(page)).toContainText('ZZT refused');
    await expect(dialog(page)).toBeVisible();
  });
});
