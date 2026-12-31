import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const DEPARTMENT_URL = '/SystemSetup/Department';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Department on the real server: list, create, edit, status, duplicate and delete', async ({
  page,
}) => {
  const code = testCode();
  const name = `ZZT smoke ${code}`;
  const row = page.locator('tr', { hasText: code });
  const dialog = page.getByRole('dialog');
  const toast = page.locator('.ant-message');

  await signIn(page);

  await test.step('the list is paged by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetDepartmentList?'));
    await page.goto(DEPARTMENT_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    expect(params.get('businessUnitId')).toBeTruthy();
    expect(params.get('pageSize')).toBe('25');
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Item Department' })).toBeVisible();
  });

  await test.step('create', async () => {
    await page.getByRole('button', { name: 'New department' }).first().click();
    await dialog.getByLabel('Department name').fill(name);
    await dialog.getByLabel('Department code').fill(code.toLowerCase());
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText(`“${name}” created`)).toBeVisible();
    await searchList(page, 'Search departments', code);
    await expect(row).toBeVisible();
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New department' }).first().click();
    await dialog.getByLabel('Department name').fill(name);
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(toast).toContainText('This Department Name already exists.');
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('edit keeps the code locked', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(dialog.getByLabel('Department code')).toBeDisabled();
    await dialog.getByLabel('Department name').fill(`${name} edited`);
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(row).toContainText(`${name} edited`);
  });

  await test.step('deactivate', async () => {
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(page.getByText(`“${name} edited” deactivated`)).toBeVisible();
    await expect(row).toContainText('Inactive');
  });

  await test.step('delete after confirming', async () => {
    await row.getByRole('button', { name: 'Delete' }).click();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText(`“${name} edited” deleted`)).toBeVisible();
    await expect(row).toHaveCount(0);
  });
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('Department on a phone: the popup is a full sheet with one button', async ({ page }) => {
    const { sheet, sheets } = phoneForm(page);
    await page
      .context()
      .route(/\/CreateDepartment/, (route) =>
        route.fulfill({ json: { success: false, message: 'ZZT refused', data: null } }),
      );
    await signIn(page);
    await page.goto(DEPARTMENT_URL);
    await page.getByRole('button', { name: 'New department' }).first().click();

    await sheet.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(sheet.getByText('Department name is required')).toBeVisible();
    await sheet.getByLabel('Department name').fill('ZZT phone');
    const create = page.waitForRequest((r) => r.url().includes('/CreateDepartment'));
    await sheet.getByRole('button', { name: 'More actions' }).click();
    await sheet.getByRole('button', { name: /Create & add another/ }).click();
    expect((await create).postDataJSON()).toMatchObject({ DepartmentName: 'ZZT phone' });
    await expect(page.locator('.ant-message')).toContainText('ZZT refused');
    await expect(sheet.getByLabel('Department name')).toHaveValue('ZZT phone');
    await sheet.getByRole('button', { name: 'Close' }).click();
    await expect(sheets).toHaveCount(0);
  });
});
