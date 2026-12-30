import { expect as baseExpect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/SystemSetup/CustomerProfile';
const CREATE_URL = '/SystemSetup/CustomerProfileCreate';
const NAME = 'ZZT smoke customer';
const MOBILE = '0000-0000-7531-99';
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

const choose = async (page: Page, label: string, option: string) => {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await optionsOf(page).filter({ hasText: option }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
};

const chooseFirst = async (page: Page, label: string) => {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  await expect(optionsOf(page).first()).toBeVisible();
  await field.press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
};

const fillRequired = async (page: Page) => {
  await page.getByLabel('Customer name').fill(NAME);
  await page.getByLabel('Billing name').fill(NAME);
  await page.getByLabel('Mobile number').fill(MOBILE);
};

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('Customer Profile on the real server: one test customer, export, view and status', async ({
  page,
}) => {
  const row = page
    .locator('tr')
    .filter({ has: page.locator('.erp-master-name').getByText(NAME, { exact: true }) });
  const toast = page.locator('.ant-message');
  const exportList = page.getByRole('button', { name: 'Export' });
  const note = `ZZT note ${testCode()}`;

  await signIn(page);

  await test.step('the list is paged by the server and is too long to export', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetCustomerList?'));
    await page.goto(LIST_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    expect(params.get('businessUnitId')).toBeTruthy();
    expect(params.get('pageSize')).toBe('25');
    expect((await response.json()).success).toBe(true);
    await expect(heading(page, 'Customer Profile')).toBeVisible();
    await exportList.click();
    await expect(toast).toContainText('Only 10,000 customers can be exported at once');
  });

  await test.step('the search is done by the server', async () => {
    const search = page.waitForResponse((r) => r.url().includes('search=ZZT'));
    await searchList(page, 'Search customers', NAME);
    await search;
    await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();
  });

  if ((await row.count()) === 0) {
    await test.step('create once, inactive and with a file', async () => {
      await page.getByRole('button', { name: 'New customer' }).first().click();
      await fillRequired(page);
      await page.getByRole('switch', { name: 'Active', exact: true }).click();
      await page.locator('input[type=file]').setInputFiles(picture('zzt-first.png'));
      await page.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(toast).toContainText('created');
      await expect(row).toContainText('Inactive');
    });
  }
  await expect(row).toHaveCount(1);

  await test.step('a filtered list is exported', async () => {
    const download = page.waitForEvent('download');
    await exportList.click();
    expect((await download).suggestedFilename()).toContain('Customer_Profile');
  });

  await test.step('edit', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(heading(page, `Edit ${NAME}`)).toBeVisible();
    await expect(page.getByLabel('Customer code')).toBeDisabled();
    await expect(page.getByText('Points now: 0.00')).toBeVisible();
    await choose(page, 'Marital status', 'Married');
    await page.getByLabel('Credit limit').fill('5000');
    await chooseFirst(page, 'Bank');
    await chooseFirst(page, 'Bank branch');
    await expect(page.getByLabel('Routing number')).not.toHaveValue('');
    await page.getByLabel('Account name').fill(NAME);
    await page.getByLabel('Account number').fill('000111222333');
    await page.getByLabel('Remarks').fill(note);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(toast).toContainText('saved');
    await expect(row).toHaveCount(1);
  });

  await test.step('the view page shows the details, credit and files', async () => {
    await row.getByRole('button', { name: 'View' }).click();
    await expect(heading(page, NAME)).toBeVisible();
    await expect(page.getByText(note)).toBeVisible();
    await expect(page.getByText(/^Credit used: .*0\.00 of .*5,000\.00$/)).toBeVisible();
    await expect(page.getByText('Bronze')).toBeVisible();
    await expect(page.getByText('Married', { exact: true })).toBeVisible();
    await expect(page.getByText('zzt-first.png')).toBeVisible();
  });

  await test.step('the customer ends inactive', async () => {
    await page.goto(LIST_URL);
    await searchList(page, 'Search customers', NAME);
    await expect(row).toHaveCount(1);
    await row.getByRole('switch', { name: 'Activate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” activated`);
    await row.getByRole('switch', { name: 'Deactivate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” deactivated`);
    await expect(row).toContainText('Inactive');
  });
});

test('Customer form with blocked writes: checks, marriage date, server message and failed upload', async ({
  page,
}) => {
  const taken = 'A customer with this Mobile Number already exists (ZZT-0001).';
  const answers = [
    { success: false, message: taken },
    { success: true, data: { CustomerId: FAKE_ID, CustomerName: NAME } },
  ];
  const context = page.context();
  await context.route(/\/EditCustomer/, (route) => route.abort());
  await context.route(/\/CreateCustomer/, (route) => route.fulfill({ json: answers.shift() }));
  await context.route(/\/UploadCustomerAttachments/, (route) =>
    route.fulfill({ json: { success: false, message: 'ZZT file is damaged.' } }),
  );
  const toast = page.locator('.ant-message');
  const create = page.getByRole('button', { name: 'Create', exact: true });

  await signIn(page);
  await page.goto(CREATE_URL);
  await expect(heading(page, 'New customer')).toBeVisible();

  await test.step('nothing is sent while a field is missing or wrong', async () => {
    await create.click();
    await expect(page.getByText('Customer name is required')).toBeVisible();
    await expect(page.getByText('Mobile number is required')).toBeVisible();
    await expect(page.getByText('Office is required')).toHaveCount(0);
    await page.getByLabel('Mobile number').fill('phone');
    await expect(page.getByText('Mobile number is not valid')).toBeVisible();
    expect(answers).toHaveLength(2);
  });

  await test.step('only a customer who is or was married has a marriage date', async () => {
    await fillRequired(page);
    await expect(page.getByLabel('Marriage date')).toHaveCount(0);
    await choose(page, 'Marital status', 'Married');
    await page.getByLabel('Date of birth').fill('2 Jan 2000');
    await page.getByLabel('Date of birth').press('Enter');
    await page.getByLabel('Marriage date').fill('1 Jan 1999');
    await page.getByLabel('Marriage date').press('Enter');
    await expect(
      page.getByText('The marriage date cannot be before the date of birth'),
    ).toBeVisible();
    await choose(page, 'Marital status', 'Single');
    await expect(page.getByLabel('Marriage date')).toHaveCount(0);
  });

  await test.step('the server message is shown as sent and the form stays', async () => {
    await page.locator('input[type=file]').setInputFiles(picture('zzt.png'));
    await create.click();
    await expect(toast).toContainText(taken);
    await expect(page.getByLabel('Customer name')).toHaveValue(NAME);
  });

  await test.step('a failed upload says so and opens the edit page', async () => {
    await create.click();
    await expect(toast).toContainText('the files were not uploaded: ZZT file is damaged.');
    await expect(page).toHaveURL(new RegExp(`/CustomerProfileEdit\\?id=${FAKE_ID}$`));
  });
});
