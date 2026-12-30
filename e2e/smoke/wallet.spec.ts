import { expect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const LIST_URL = '/POS/WalletSetup';
const NAME = 'ZZT smoke wallet';
const FILE = {
  name: 'zzt-note.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4 ZZT'),
};

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.use({ actionTimeout: 15_000 });

const walletRow = (page: Page) => page.locator('tbody tr', { hasText: NAME });

async function findWallet(page: Page) {
  await page.goto(LIST_URL);
  const answer = page.waitForResponse((r) => r.url().includes('search=ZZT'));
  await searchList(page, 'Search wallets', NAME);
  await answer;
  await expect(page.locator('tbody tr', { hasText: 'Nagad' })).toHaveCount(0);
}

async function switchTo(page: Page, action: string, result: string) {
  await walletRow(page).getByRole('switch', { name: action, exact: true }).click();
  await expect(page.getByText(`“${NAME}” ${result}`).last()).toBeVisible();
}

async function createInactiveWallet(page: Page) {
  await page.getByRole('button', { name: 'New wallet' }).first().click();
  await page.getByLabel('Wallet name').fill(NAME);
  await page.getByLabel('Wallet type').click();
  await page.locator('.ant-select-item-option', { hasText: 'MFS' }).click();
  await expect(page.getByLabel('Customer mobile required')).toBeChecked();
  await page.getByLabel('Active', { exact: true }).click();
  await expect(page.getByLabel('Active', { exact: true })).not.toBeChecked();
  await page.getByLabel('Commission (%)').fill('1.5');
  await page.getByLabel('Bank account').click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await page.getByText('Selected branches', { exact: true }).click();
  await page.getByRole('combobox', { name: /^Branches/ }).click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByText(`“${NAME}” created`)).toBeVisible();
  await findWallet(page);
}

test('Wallet on the real server: create once, edit, file, status and duplicate name', async ({
  page,
}) => {
  test.slow();
  const remark = `ZZT ${testCode()}`;
  await signIn(page);
  await findWallet(page);
  if ((await walletRow(page).count()) === 0) await createInactiveWallet(page);

  await walletRow(page).getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByLabel('Wallet name')).toHaveValue(NAME);
  await page.getByLabel('Remarks').fill(remark);
  await page.locator('input[type=file]').setInputFiles(FILE);
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(page.getByText(`“${NAME}” saved`)).toBeVisible();

  await findWallet(page);
  await walletRow(page).getByText(NAME).click();
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.getByText(remark)).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: `Download ${FILE.name}` }).click();
  expect((await download).suggestedFilename()).toBe(FILE.name);

  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('button', { name: `Remove ${FILE.name}` }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText(FILE.name)).toHaveCount(0);

  await findWallet(page);
  if (await walletRow(page).getByRole('switch', { name: 'Deactivate' }).count())
    await switchTo(page, 'Deactivate', 'deactivated');
  await switchTo(page, 'Activate', 'activated');
  await switchTo(page, 'Deactivate', 'deactivated');
  await expect(walletRow(page).getByText('Inactive', { exact: true })).toBeVisible();

  const exported = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export' }).click();
  expect((await exported).suggestedFilename()).toMatch(/^Wallet_\d{8}\.xlsx$/);

  await walletRow(page).getByRole('button', { name: 'Copy' }).last().click();
  await page.getByLabel('Wallet name').fill(NAME);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByText('A wallet with this name already exists.')).toBeVisible();
});
