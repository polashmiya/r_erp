import { expect, test, type Request } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const TEST_NAME = 'ZZT smoke VAT';

const isVatPost = (action: string) => (request: Request) =>
  request.method() === 'POST' && request.url().includes(`/VatSetup/${action}`);

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('VAT on the real server: list, create once, edit, duplicate and status', async ({ page }) => {
  const name = `${TEST_NAME} ${testCode()}`;
  const row = page.locator('tr', { hasText: TEST_NAME });
  const dialog = page.getByRole('dialog');

  await signIn(page);

  await test.step('the short URL opens the list of the selected unit', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetAllVAT?'));
    await page.goto('/SystemSetup/VatSetup');
    const response = await list;
    expect(new URL(response.url()).searchParams.get('businessUnitId')).toBeTruthy();
    expect((await response.json()).success).toBe(true);
    await expect(page).toHaveURL(/\/SystemSetup\/VatSetup\/Index/);
    await expect(page.getByRole('heading', { name: 'VAT Setup' })).toBeVisible();
    await searchList(page, 'Search VAT rates', TEST_NAME);
    await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();
  });

  if ((await row.count()) === 0) {
    await test.step('create a sales VAT', async () => {
      await page.getByRole('button', { name: 'New VAT' }).first().click();
      await dialog.getByLabel('VAT name').fill(name);
      await dialog.getByLabel('VAT percentage').fill('5');
      await dialog.getByLabel('Sales').check();
      await dialog.getByLabel('Supply type').click();
      await page.getByTitle('Retail/Wholesale/Trade Based Supply').click();
      const create = page.waitForRequest(isVatPost('CreateVAT'));
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      const body = (await create).postDataJSON();
      expect(body).toMatchObject({ VatPercentage: 5, PurchaseSupplyTypeID: '0' });
      expect(body.SalesSupplyTypeID).not.toBe('0');
      await expect(page.getByText(`“${name}” created`)).toBeVisible();
    });
  }

  await test.step('edit changes only the name', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(dialog.getByLabel('VAT percentage')).toBeDisabled();
    await expect(dialog.getByLabel('Supply type')).toBeDisabled();
    await dialog.getByLabel('VAT name').fill(`${name} edited`);
    const edit = page.waitForRequest(isVatPost('EditVAT'));
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    expect((await edit).postDataJSON()).toMatchObject({
      VatName: `${name} edited`,
      VatPercentage: 5,
      PurchaseSupplyTypeID: '0',
    });
    await expect(row).toContainText(`${name} edited`);
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New VAT' }).first().click();
    await dialog.getByLabel('VAT name').fill(`${name} edited`);
    await expect(dialog.getByText('This VAT Name already exists.')).toBeVisible();
    await dialog.getByLabel('VAT percentage').fill('5');
    await dialog.getByLabel('Supply type').click();
    await page.getByTitle('Zero Rated Goods/Service').click();
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-message')).toContainText('This VAT Name already exists.');
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('status changes re-post the record and it ends inactive', async () => {
    const activate = row.getByRole('switch', { name: 'Activate', exact: true });
    if (await activate.isVisible()) {
      await activate.click();
      await expect(page.getByText(`“${name} edited” activated`)).toBeVisible();
    }
    const edit = page.waitForRequest(
      (request) => isVatPost('EditVAT')(request) && !request.postDataJSON().IsActive,
    );
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    expect((await edit).postDataJSON()).toMatchObject({ VatName: `${name} edited` });
    await expect(page.getByText(`“${name} edited” deactivated`)).toBeVisible();
    await expect(row).toContainText('Inactive');
  });
});
