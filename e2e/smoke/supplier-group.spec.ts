import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const SUPPLIER_GROUP_URL = '/SystemSetup/SupplierGroup';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Supplier Group on the real server: list, create, edit, status, duplicate and delete', async ({
  page,
}) => {
  const name = `ZZT smoke ${testCode()}`;
  const row = page.locator('tr', { hasText: name });
  const dialog = page.getByRole('dialog');
  const toast = page.locator('.ant-message');

  await signIn(page);

  await test.step('the list is paged by the server and not tied to a business unit', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetSupplierGroupList?'));
    await page.goto(SUPPLIER_GROUP_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    expect(params.get('businessUnitId')).toBeNull();
    expect(params.get('pageSize')).toBe('25');
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Supplier Group' })).toBeVisible();
  });

  await test.step('create', async () => {
    await page.getByRole('button', { name: 'New supplier group' }).first().click();
    await dialog.getByLabel('Group name').fill(name);
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText(`“${name}” created`)).toBeVisible();
    await searchList(page, 'Search supplier groups', name);
    await expect(row).toBeVisible();
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New supplier group' }).first().click();
    await dialog.getByLabel('Group name').fill(name);
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(toast).toContainText('This Supplier Group already exists.');
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('edit', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await dialog.getByLabel('Group name').fill(`${name} edited`);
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
