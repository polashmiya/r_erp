import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const TEST_NAME = 'ZZT smoke group';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('Location group on the real server: list, create once, edit, duplicate and status', async ({
  page,
}) => {
  const name = `${TEST_NAME} ${testCode()}`;
  const row = page.locator('tr', { hasText: TEST_NAME });
  const dialog = page.getByRole('dialog');

  const chooseType = async () => {
    await dialog.getByLabel('Group type').click();
    await page.getByTitle('Item Location').click();
  };

  await signIn(page);

  await test.step('the list is paged and searched by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetLocationGroupList?'));
    await page.goto('/SystemSetup/LocationGroup');
    const response = await list;
    expect(new URL(response.url()).searchParams.get('businessUnitId')).toBeTruthy();
    expect((await response.json()).success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Location Group' })).toBeVisible();
    const search = page.waitForResponse((r) => r.url().includes('search=ZZT'));
    await searchList(page, 'Search location groups', TEST_NAME);
    await search;
    await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();
  });

  if ((await row.count()) === 0) {
    await test.step('create', async () => {
      await page.getByRole('button', { name: 'New location group' }).first().click();
      await dialog.getByLabel('Group name').fill(name);
      await chooseType();
      await dialog.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText(`“${name}” created`)).toBeVisible();
      await expect(row).toContainText('Item Location');
    });
  }

  await test.step('edit', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await dialog.getByLabel('Group name').fill(`${name} edited`);
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(row).toContainText(`${name} edited`);
  });

  await test.step('a duplicate name shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New location group' }).first().click();
    await dialog.getByLabel('Group name').fill(`${name} edited`);
    await chooseType();
    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.locator('.ant-message')).toContainText(
      `A group named "${name} edited" already exists for Item Location.`,
    );
    await dialog.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('the group ends inactive', async () => {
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
