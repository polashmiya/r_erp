import { expect, test, type Request } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const UOM_URL = '/SystemSetup/UnitOfMeasurement/Index';

const isUomPost = (action: string) => (request: Request) =>
  request.method() === 'POST' && request.url().includes(`/UnitOfMeasurement/${action}`);

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('UOM on the real server: list, create, edit, status and a server message', async ({
  page,
}) => {
  const code = testCode();
  const name = `ZZT smoke ${code}`;
  const row = page.locator('tr', { hasText: code });
  const dialog = page.getByRole('dialog');

  await test.step('sign in through the bridge, then on the app', () => signIn(page));

  await test.step('the list loads from the real server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetAllUOM?'));
    await page.goto(UOM_URL);
    const response = await list;
    expect(new URL(response.url()).searchParams.get('branchId')).toBeTruthy();
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Unit of Measurement' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'UOM name' })).toBeVisible();
  });

  await test.step('create a UOM; the code is upper-cased', async () => {
    await page.getByRole('button', { name: 'New UOM' }).first().click();
    await dialog.getByLabel('UOM code').fill(code.toLowerCase());
    await expect(dialog.getByLabel('UOM code')).toHaveValue(code);
    await expect(dialog.getByText('Looks good — this code is available.')).toBeVisible();
    await dialog.getByLabel('UOM name').fill(name);
    await dialog.getByRole('switch', { name: 'Allow decimal quantity' }).click();
    const create = page.waitForRequest(isUomPost('CreateUOM'));
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    expect((await create).postDataJSON()).toMatchObject({ UomCode: code, IsDecimalAllowed: true });
    await expect(page.getByText(`“${name}” created`)).toBeVisible();
    await searchList(page, 'Search units of measurement', code);
    await expect(row).toBeVisible();
  });

  await test.step('a duplicate code shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New UOM' }).first().click();
    await dialog.getByLabel('UOM code').fill(code);
    await expect(dialog.getByText('This UOM Code already exists.')).toBeVisible();
    await dialog.getByLabel('UOM name').fill(name);
    const response = page.waitForResponse((r) => isUomPost('CreateUOM')(r.request()));
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    expect(await (await response).json()).toMatchObject({
      success: false,
      message: 'This UOM Code already exists.',
    });
    await expect(page.locator('.ant-message')).toContainText('This UOM Code already exists.');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('edit keeps the code locked and sends the whole record', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(dialog.getByLabel('UOM code')).toBeDisabled();
    await dialog.getByLabel('UOM name').fill(`${name} edited`);
    await dialog.getByLabel('Description').fill('ZZT smoke description');
    const edit = page.waitForRequest(isUomPost('EditUOM'));
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    expect((await edit).postDataJSON()).toMatchObject({
      UomCode: code,
      UomName: `${name} edited`,
      UomDescription: 'ZZT smoke description',
      IsDecimalAllowed: true,
      IsActive: true,
    });
    await expect(page.getByText(`“${name} edited” saved`)).toBeVisible();
    await expect(row).toContainText(`${name} edited`);
  });

  await test.step('deactivate re-posts EditUOM with IsActive flipped', async () => {
    const edit = page.waitForRequest(isUomPost('EditUOM'));
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    expect((await edit).postDataJSON()).toMatchObject({
      UomCode: code,
      UomDescription: 'ZZT smoke description',
      IsDecimalAllowed: true,
      IsActive: false,
    });
    await expect(page.getByText(`“${name} edited” deactivated`)).toBeVisible();
    await expect(row).toContainText('Inactive');
  });
});
