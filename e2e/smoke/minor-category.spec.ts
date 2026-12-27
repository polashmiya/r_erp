import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const MINOR_CATEGORY_URL = '/SystemSetup/MinorCategory';
const API = '/SystemSetup/ConfigurationSetup';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Minor Category on the real server: list, dependent form, filter, edit, status and delete', async ({
  page,
}) => {
  test.slow();
  const tag = testCode();
  const categoryName = `ZZT parent ${tag}`;
  const subName = `ZZT sub ${tag}`;
  const name = `ZZT minor ${tag}`;
  const row = page.locator('tr', { hasText: name });
  const dialog = page.getByRole('dialog');
  const option = page.locator('.ant-select-item-option:visible');
  const category = dialog.getByRole('combobox', { name: 'Category', exact: true });
  const subCategory = dialog.getByRole('combobox', { name: 'Sub category', exact: true });
  const unit = { accountId: '', businessUnitId: '' };

  await signIn(page);

  await test.step('the list is paged by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetMinorCategoryList?'));
    await page.goto(MINOR_CATEGORY_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    unit.accountId = params.get('accountId') ?? '';
    unit.businessUnitId = params.get('businessUnitId') ?? '';
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Item Minor Category' })).toBeVisible();
  });

  const create = async (action: string, body: object) => {
    const data = {
      AccountID: Number(unit.accountId),
      BusinessUnitID: Number(unit.businessUnitId),
      ImageSource: null,
      IsActive: true,
      ...body,
    };
    return (await (await page.request.post(`${API}/${action}`, { data })).json()).data;
  };
  const remove = (action: string, id: number) =>
    page.request.post(`${API}/${action}`, { params: { id, ...unit } });

  const categories = await page.request.get(`${API}/GetCategoryList`, {
    params: { ...unit, page: 1, pageSize: 1 },
  });
  const { CategoryName: otherCategory, DepartmentID } = (await categories.json()).data.Items[0];
  const { CategoryID } = await create('CreateCategory', {
    DepartmentID,
    CategoryCode: `Z${tag.slice(-2)}`,
    CategoryName: categoryName,
  });
  const { SubCategoryID } = await create('CreateSubCategory', {
    CategoryID,
    SubCategoryName: subName,
  });

  try {
    await test.step('the sub category depends on the category', async () => {
      await page.reload();
      await page.getByRole('button', { name: 'New minor category' }).first().click();
      await expect(subCategory).toBeDisabled();
      await category.fill(tag);
      await option.filter({ hasText: categoryName }).click();
      await subCategory.fill(tag);
      await option.filter({ hasText: subName }).click();
      await expect(dialog.getByTitle(subName)).toBeVisible();

      await category.fill(otherCategory);
      await option.filter({ hasText: otherCategory }).first().click();
      await expect(dialog.getByTitle(subName)).toHaveCount(0);

      await category.fill(tag);
      await option.filter({ hasText: categoryName }).click();
      await subCategory.fill(tag);
      await option.filter({ hasText: subName }).click();
      await dialog.getByLabel('Minor category name').fill(name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText(`“${name}” created`)).toBeVisible();
    });

    await test.step('the sub category filter is searched by category name too', async () => {
      await page.getByRole('button', { name: 'Show filters' }).click();
      const filtered = page.waitForResponse((r) =>
        r.url().includes(`subCategoryId=${SubCategoryID}`),
      );
      await page.getByLabel('Sub category', { exact: true }).fill(categoryName);
      await option.filter({ hasText: subName }).click();
      expect((await (await filtered).json()).data.TotalCount).toBe(1);
      await expect(row).toContainText(subName);
    });

    await test.step('a duplicate name shows the server message as sent', async () => {
      await page.getByRole('button', { name: 'New minor category' }).first().click();
      await expect(dialog.getByTitle(subName)).toBeVisible();
      await dialog.getByLabel('Minor category name').fill(name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.locator('.ant-message')).toContainText(
        'This Minor Category Name already exists',
      );
      await dialog.getByRole('button', { name: 'Close' }).click();
    });

    await test.step('edit', async () => {
      await row.getByRole('button', { name: 'Edit' }).click();
      await expect(dialog.getByTitle(categoryName)).toBeVisible();
      await expect(dialog.getByTitle(subName)).toBeVisible();
      await dialog.getByLabel('Minor category name').fill(`${name} edited`);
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
    await remove('DeleteSubCategory', SubCategoryID);
    await remove('DeleteCategory', CategoryID);
  }
});
