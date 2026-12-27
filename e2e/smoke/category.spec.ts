import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const CATEGORY_URL = '/SystemSetup/Category';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Category on the real server: list, filter, create, edit, status, duplicate and delete', async ({
  page,
}) => {
  test.slow();
  const tag = testCode();
  const code = `Z${tag.slice(-2)}`;
  const name = `ZZT category ${tag}`;
  const row = page.locator('tr', { hasText: name });
  const dialog = page.getByRole('dialog');
  const option = page.locator('.ant-select-item-option:visible');
  let department = '';

  await signIn(page);

  await test.step('the list is paged by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetCategoryList?'));
    await page.goto(CATEGORY_URL);
    const response = await list;
    expect(new URL(response.url()).searchParams.get('businessUnitId')).toBeTruthy();
    const body = await response.json();
    expect(body.success).toBe(true);
    department = body.data.Items[0].DepartmentName;
    await expect(page.getByRole('heading', { name: 'Item Category' })).toBeVisible();
  });

  await test.step('the department filter goes to the server', async () => {
    await page.getByRole('button', { name: 'Show filters' }).click();
    const filtered = page.waitForResponse((r) => r.url().includes('departmentId='));
    await page.getByLabel('Department', { exact: true }).click();
    await option.filter({ hasText: department }).click();
    expect((await (await filtered).json()).data.TotalCount).toBeGreaterThan(0);
  });

  await test.step('create under the filtered department', async () => {
    await page.getByRole('button', { name: 'New category' }).first().click();
    await expect(dialog.getByTitle(department)).toBeVisible();
    await dialog.getByLabel('Category name').fill(name);
    await dialog.getByLabel('Category code').fill(code.toLowerCase());
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText(`“${name}” created`)).toBeVisible();
    await page.getByLabel('Search categories').fill(tag);
    await expect(row).toContainText(code);
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New category' }).first().click();
    await dialog.getByLabel('Category name').fill(name);
    await dialog.getByLabel('Category code').fill(code);
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-message')).toContainText('This Category Name already exists');
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('edit keeps the code locked', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(dialog.getByLabel('Category code')).toBeDisabled();
    await dialog.getByLabel('Category name').fill(`${name} edited`);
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
