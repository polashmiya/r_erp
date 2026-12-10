import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Page, type Request } from '@playwright/test';

const UOM_URL = '/SystemSetup/UnitOfMeasurement/Index';
const MOCK_LOGIN = { user: 'admin', password: 'Admin@123' };

function localEnv(): Record<string, string> {
  if (!existsSync('.env.local')) return {};
  return Object.fromEntries(
    readFileSync('.env.local', 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.includes('='))
      .map((line) => [
        line.slice(0, line.indexOf('=')).trim(),
        line.slice(line.indexOf('=') + 1).trim(),
      ]),
  );
}

const env = localEnv();
const account = {
  user: process.env.E2E_USER ?? env.E2E_USER,
  password: process.env.E2E_PASSWORD ?? env.E2E_PASSWORD,
};

async function signIn(page: Page) {
  await page.goto('/__legacy/Account/Login');
  await page.locator('input[name=UserLoginId]').fill(account.user ?? '');
  await page.locator('input[name=Password]').fill(account.password ?? '');
  await Promise.all([
    page.waitForURL('**/Home/Index'),
    page.locator('#formAuthentication button[type=submit]').click(),
  ]);

  await page.goto('/Account/Login');
  await page.getByLabel('Email or username').fill(MOCK_LOGIN.user);
  await page.getByLabel('Password', { exact: true }).fill(MOCK_LOGIN.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page.getByText('Your modules')).toBeVisible();
}

const isUomPost = (action: string) => (request: Request) =>
  request.method() === 'POST' && request.url().includes(`/UnitOfMeasurement/${action}`);

test.skip(!account.user || !account.password, 'Set E2E_USER and E2E_PASSWORD in .env.local');

test('UOM on the real server: list, create, edit, status and a server message', async ({
  page,
}) => {
  const code = `ZZT${Date.now().toString(36).slice(-7).toUpperCase()}`;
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
    await page.getByRole('button', { name: 'New UOM' }).click();
    await dialog.getByLabel('UOM code').fill(code.toLowerCase());
    await expect(dialog.getByLabel('UOM code')).toHaveValue(code);
    await expect(dialog.getByText('Looks good — this code is available.')).toBeVisible();
    await dialog.getByLabel('UOM name').fill(name);
    await dialog.getByRole('switch', { name: 'Allow decimal quantity' }).click();
    const create = page.waitForRequest(isUomPost('CreateUOM'));
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    expect((await create).postDataJSON()).toMatchObject({ UomCode: code, IsDecimalAllowed: true });
    await expect(page.getByText(`“${name}” created`)).toBeVisible();
    await page.getByLabel('Search units of measurement').fill(code);
    await expect(row).toBeVisible();
  });

  await test.step('a duplicate code shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New UOM' }).click();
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
