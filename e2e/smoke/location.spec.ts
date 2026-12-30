import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const TEST_NAME = 'ZZT smoke location';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('Location on the real server: list, create once, edit, duplicate and status', async ({
  page,
}) => {
  const name = `${TEST_NAME} ${testCode()}`;
  const row = page.locator('tr', { hasText: TEST_NAME });
  const dialog = page.getByRole('dialog');
  const options = page.locator('.ant-select-item-option:visible');

  const chooseFirst = async (label: string) => {
    await dialog.getByLabel(label).click();
    await expect(options.first()).toBeVisible();
    await dialog.getByLabel(label).press('Enter');
    await expect(options).toHaveCount(0);
  };

  const fillForm = async (locationName: string) => {
    await dialog.getByLabel('Location name').fill(locationName);
    await expect(dialog.getByLabel('Warehouse')).toBeDisabled();
    await expect(dialog.getByLabel('Location group')).toBeDisabled();
    await chooseFirst('Branch');
    await chooseFirst('Warehouse');
    await dialog.getByLabel('Location type').click();
    await page.getByTitle('Item Location').click();
    await expect(dialog.getByLabel('Location group')).toBeEnabled();
  };

  await signIn(page);

  await test.step('the list is paged and searched by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetLocationList?'));
    await page.goto('/SystemSetup/Location');
    const response = await list;
    expect(new URL(response.url()).searchParams.get('businessUnitId')).toBeTruthy();
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Location', exact: true })).toBeVisible();
    const search = page.waitForResponse((r) => r.url().includes('search=ZZT'));
    await searchList(page, 'Search locations', TEST_NAME);
    await search;
    await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();
  });

  if ((await row.count()) === 0) {
    await test.step('create in a warehouse of the branch', async () => {
      await page.getByRole('button', { name: 'New location' }).first().click();
      await fillForm(name);
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText(`“${name}” created`)).toBeVisible();
      await expect(row).toContainText('Item Location');
    });
  }

  await test.step('edit', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await dialog.getByLabel('Location name').fill(`${name} edited`);
    await dialog.getByLabel('Remarks').fill('ZZT smoke remark');
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(row).toContainText(`${name} edited`);
    await expect(row).toContainText('ZZT smoke remark');
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New location' }).first().click();
    await fillForm(`${name} edited`);
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-message')).toContainText(
      `This warehouse already has a location named "${name} edited".`,
    );
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('the location ends inactive', async () => {
    const activate = row.getByRole('switch', { name: 'Activate', exact: true });
    if (await activate.isVisible()) {
      await activate.click();
      await expect(page.getByText(`“${name} edited” activated`)).toBeVisible();
    }
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(page.getByText(`“${name} edited” deactivated`)).toBeVisible();
    await expect(row).toContainText('Inactive');
  });
});
