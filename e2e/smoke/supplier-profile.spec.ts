import { expect as baseExpect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/SystemSetup/SupplierProfile';
const CREATE_URL = '/SystemSetup/SupplierProfileCreate';
const NAME = 'ZZT smoke supplier';
const FAKE_ID = 999999990;
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const picture = (name: string) => ({
  name,
  mimeType: 'image/png',
  buffer: Buffer.from(PNG, 'base64'),
});

const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });

const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');

const chooseFirst = async (page: Page, label: string) => {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  await expect(optionsOf(page).first()).toBeVisible();
  await field.press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
};

const fillRequired = async (page: Page) => {
  await page.getByLabel('Supplier name').fill(NAME);
  await page.getByLabel('Mobile number').fill('000-000-0001');
  await page.getByLabel('Address').fill('1 Example Road');
  await chooseFirst(page, 'Supplier group');
  await page.getByRole('combobox', { name: 'Payment type', exact: true }).click();
  await optionsOf(page).filter({ hasText: 'Credit' }).click();
  await page.getByLabel('Credit term (days)').fill('30');
};

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('Supplier Profile on the real server: one test supplier, files, view, copy and status', async ({
  page,
}) => {
  const row = page
    .locator('tr')
    .filter({ has: page.locator('.erp-master-name').getByText(NAME, { exact: true }) });
  const toast = page.locator('.ant-message');
  const file = `${testCode()}.png`;

  await signIn(page);

  await test.step('the list is paged and searched by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetSupplierList?'));
    await page.goto(LIST_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    expect(params.get('businessUnitId')).toBeTruthy();
    expect(params.get('pageSize')).toBe('25');
    expect((await response.json()).success).toBe(true);
    await expect(heading(page, 'Supplier Profile')).toBeVisible();
    const search = page.waitForResponse((r) => r.url().includes('search=ZZT'));
    await searchList(page, 'Search suppliers', NAME);
    await search;
    await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();
  });

  if ((await row.count()) === 0) {
    await test.step('create once, inactive and with a file', async () => {
      await page.getByRole('button', { name: 'New supplier' }).first().click();
      await fillRequired(page);
      await page.getByRole('switch', { name: 'Active', exact: true }).click();
      await page.locator('input[type=file]').setInputFiles(picture('zzt-first.png'));
      await page.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(toast).toContainText('created');
      await expect(row).toContainText('Inactive');
    });
  }
  await expect(row).toHaveCount(1);

  await test.step('edit: files, bank, its branch and the routing number', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(heading(page, `Edit ${NAME}`)).toBeVisible();
    await expect(page.getByLabel('Supplier code')).toBeDisabled();
    await page.locator('input[type=file]').setInputFiles(picture(file));
    await expect(toast).toContainText('Attachments uploaded');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Download ${file}` }).click();
    expect((await download).suggestedFilename()).toBe(file);
    await page.getByRole('button', { name: `Remove ${file}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast).toContainText('Attachment removed');
    await expect(page.getByText(file, { exact: true })).toHaveCount(0);

    await chooseFirst(page, 'Bank');
    await chooseFirst(page, 'Bank branch');
    await expect(page.getByLabel('Routing number')).not.toHaveValue('');
    await page.getByLabel('Account name').fill(NAME);
    await page.getByLabel('Account number').fill('000111222333');
    await page.getByLabel('Notes').fill(`ZZT note ${file}`);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(toast).toContainText('saved');
    await expect(row).toHaveCount(1);
  });

  await test.step('the view page shows the details, purchases and files', async () => {
    await row.getByRole('button', { name: 'View' }).click();
    await expect(heading(page, NAME)).toBeVisible();
    await expect(page.getByText(`ZZT note ${file}`)).toBeVisible();
    await expect(page.getByText('No purchases from this supplier yet')).toBeVisible();
    await expect(page.getByText('•••• 2333')).toBeVisible();
    await expect(page.getByText('zzt-first.png')).toBeVisible();
  });

  await test.step('copy starts a new form without the code', async () => {
    await page.getByRole('button', { name: 'Copy as new' }).click();
    await expect(heading(page, 'New supplier')).toBeVisible();
    await expect(page.getByLabel('Supplier name')).toHaveValue(NAME);
    await expect(page.getByLabel('Supplier code')).toHaveValue('');
  });

  await test.step('the supplier ends inactive', async () => {
    await page.goto(LIST_URL);
    await searchList(page, 'Search suppliers', NAME);
    await expect(row).toHaveCount(1);
    await row.getByRole('switch', { name: 'Activate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” activated`);
    await row.getByRole('switch', { name: 'Deactivate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” deactivated`);
    await expect(row).toContainText('Inactive');
  });
});

test('Supplier form with blocked writes: checks, dependent fields and a failed upload', async ({
  page,
}) => {
  await page.context().route(/\/EditSupplier/, (route) => route.abort());
  await page.context().route(/\/CreateSupplier/, (route) =>
    route.fulfill({
      json: { success: true, data: { SupplierId: FAKE_ID, SupplierName: NAME } },
    }),
  );
  await page
    .context()
    .route(/\/UploadSupplierAttachments/, (route) =>
      route.fulfill({ json: { success: false, message: 'ZZT file is damaged.' } }),
    );

  await signIn(page);
  await page.goto(CREATE_URL);
  await expect(heading(page, 'New supplier')).toBeVisible();

  await test.step('nothing is sent while a field is missing or wrong', async () => {
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Supplier name is required')).toBeVisible();
    await expect(page.getByText('Payment type is required')).toBeVisible();
    await page.getByLabel('Mobile number').fill('phone');
    await expect(page.getByText('Mobile number is not valid')).toBeVisible();
  });

  await test.step('bank, credit and tax fields follow their parent', async () => {
    await expect(page.getByRole('combobox', { name: 'Bank branch' })).toBeDisabled();
    await expect(page.getByLabel('Credit term (days)')).toHaveCount(0);
    await fillRequired(page);
    await chooseFirst(page, 'Bank');
    await expect(page.getByRole('combobox', { name: 'Bank branch' })).toBeEnabled();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Bank branch is required')).toBeVisible();
    await chooseFirst(page, 'Bank branch');
    await page.getByLabel('Account name').fill(NAME);
    await page.getByLabel('Account number').fill('000111222333');
    await page.getByRole('switch', { name: 'Anonymous supplier' }).click();
    await expect(page.getByLabel('TIN', { exact: true })).toHaveCount(0);
  });

  await test.step('a failed upload says so and opens the edit page', async () => {
    await page.locator('input[type=file]').setInputFiles(picture('zzt.png'));
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-message')).toContainText(
      'the files were not uploaded: ZZT file is damaged.',
    );
    await expect(page).toHaveURL(new RegExp(`/SupplierProfileEdit\\?id=${FAKE_ID}$`));
  });
});
