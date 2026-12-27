import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const SUB_CATEGORY_URL = '/SystemSetup/SubCategory';
const API = '/SystemSetup/ConfigurationSetup';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Sub Category on the real server: list, dependent form, edit, status, duplicate and delete', async ({
  page,
}) => {
  test.slow();
  const tag = testCode();
  const parent = `ZZT parent ${tag}`;
  const name = `ZZT sub ${tag}`;
  const row = page.locator('tr', { hasText: name });
  const dialog = page.getByRole('dialog');
  const option = page.locator('.ant-select-item-option:visible');
  const unit = { accountId: '', businessUnitId: '' };

  await signIn(page);

  await test.step('the list is paged by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetSubCategoryList?'));
    await page.goto(SUB_CATEGORY_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    unit.accountId = params.get('accountId') ?? '';
    unit.businessUnitId = params.get('businessUnitId') ?? '';
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Item Sub Category' })).toBeVisible();
  });

  const categories = await page.request.get(`${API}/GetCategoryList`, {
    params: { ...unit, page: 1, pageSize: 1 },
  });
  const { DepartmentID, DepartmentName } = (await categories.json()).data.Items[0];
  const created = await page.request.post(`${API}/CreateCategory`, {
    data: {
      AccountID: Number(unit.accountId),
      BusinessUnitID: Number(unit.businessUnitId),
      DepartmentID,
      CategoryCode: `Z${tag.slice(-2)}`,
      CategoryName: parent,
      ImageSource: null,
      IsActive: true,
    },
  });
  const { CategoryID } = (await created.json()).data;

  try {
    await test.step('the category list waits for a department', async () => {
      await page.reload();
      await page.getByRole('button', { name: 'New sub category' }).first().click();
      const category = dialog.getByRole('combobox', { name: 'Category', exact: true });
      await expect(category).toBeDisabled();
      await expect(dialog.getByText('Select a department first')).toBeVisible();
      await dialog.getByLabel('Department').fill(DepartmentName);
      await option.filter({ hasText: DepartmentName }).click();
      await category.fill(tag);
      await option.filter({ hasText: parent }).click();
      await dialog.getByLabel('Sub category name').fill(name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText(`“${name}” created`)).toBeVisible();
    });

    await test.step('the category filter goes to the server and prefills a new record', async () => {
      await page.getByRole('button', { name: 'Show filters' }).click();
      const filtered = page.waitForResponse((r) => r.url().includes(`categoryId=${CategoryID}`));
      await page.getByLabel('Category', { exact: true }).fill(tag);
      await option.filter({ hasText: parent }).click();
      expect((await (await filtered).json()).data.TotalCount).toBe(1);
      await expect(row).toContainText(parent);
    });

    await test.step('a duplicate name shows the server message as sent', async () => {
      await page.getByRole('button', { name: 'New sub category' }).first().click();
      await expect(dialog.getByTitle(parent)).toBeVisible();
      await dialog.getByLabel('Sub category name').fill(name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.locator('.ant-message')).toContainText(
        'This Sub Category Name already exists',
      );
      await dialog.getByRole('button', { name: 'Close' }).click();
    });

    await test.step('edit', async () => {
      await row.getByRole('button', { name: 'Edit' }).click();
      await expect(dialog.getByTitle(parent)).toBeVisible();
      await dialog.getByLabel('Sub category name').fill(`${name} edited`);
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
  } finally {
    await page.request.post(`${API}/DeleteCategory`, { params: { id: CategoryID, ...unit } });
  }
});
