import { expect, test, type Page } from '@playwright/test';
import { filterChip, openFilters, searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const LIST_URL = '/SystemSetup/MetalProfile';
const STONE = { Origin: 'Lab-grown', Shape: 'Trillion', Clarity: 'I1', Color: 'K-L' };

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const listOf = (page: Page, metalTypeId: number) =>
  page.waitForResponse(
    (r) => r.url().includes('/GetMetalProfileList?') && r.url().includes(`TypeId=${metalTypeId}`),
  );

const pick = (page: Page, option: string) =>
  page.locator('.ant-select-dropdown:visible').getByTitle(option, { exact: true }).click();

const choose = async (page: Page, label: string, option: string) => {
  await page.getByRole('combobox', { name: label }).click();
  await pick(page, option);
};

test('Metal Profile rules on real data, without saving', async ({ page }) => {
  await signIn(page);
  await page.context().route('**/{Create,Edit}MetalProfile*', (route) => route.abort());

  const goldList = listOf(page, 1);
  await page.goto(LIST_URL);
  const existing = (await (await goldList).json()).data.Items[0];
  await expect(page.getByRole('heading', { name: 'Metal Profile' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Karat' })).toBeVisible();

  await test.step('the metal type decides the columns and filters', async () => {
    const stoneList = listOf(page, 2);
    await page.getByRole('tab', { name: 'Diamond' }).click();
    const { TotalCount } = (await (await stoneList).json()).data;
    await expect(page).toHaveURL(/metalTypeId=2/);
    await expect(page.getByRole('columnheader', { name: 'Clarity' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Karat' })).toHaveCount(0);
    await expect(page.locator('.erp-table')).toContainText(`of ${TotalCount}`);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    expect((await download).suggestedFilename()).toMatch(/^Metal_Profile_Diamond_\d{8}\.xlsx$/);

    const filtered = page.waitForResponse((r) => r.url().includes('StoneSize=0.35'));
    await openFilters(page);
    await filterChip(page, 'Stone size').click();
    await page.getByRole('dialog').getByRole('spinbutton').fill('0.35');
    await page.getByRole('dialog').getByRole('spinbutton').press('Enter');
    const found = (await (await filtered).json()).data.TotalCount;
    await expect(page.locator('.erp-table')).toContainText(`of ${found}`);
    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.getByRole('tab', { name: 'Diamond' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  await test.step('the form follows the metal type and the karat', async () => {
    await page.getByRole('tab', { name: 'Gold' }).click();
    await page.getByRole('button', { name: 'New profile' }).first().click();
    await expect(page).toHaveURL(/MetalProfileCreate\?metalTypeId=1$/);
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Karat is required')).toBeVisible();

    await choose(page, 'Karat', '24K');
    await expect(page.getByLabel('Standard purity')).toHaveValue('99.9');
    await expect(page.getByLabel('Min purity')).toHaveValue('99.4');
    await expect(page.getByLabel('Max purity')).toHaveValue('100');

    await page.getByLabel('Min purity').fill('99');
    await choose(page, 'Karat', '18K');
    await expect(page.getByLabel('Standard purity')).toHaveValue('75');
    await expect(page.getByLabel('Min purity')).toHaveValue('99');

    await choose(page, 'Use as', 'Finished Goods');
    await choose(page, 'Karat', 'Mixed / Scrap');
    await expect(page.getByLabel('Standard purity')).toBeDisabled();
    await expect(page.getByLabel('Min purity')).toHaveValue('0');
    await expect(page.locator('.ant-select-content[title="Raw Material"]')).toBeVisible();
  });

  await test.step('a duplicate is shown while filling the form', async () => {
    await choose(page, 'Karat', existing.KaratText);
    await choose(page, 'Color', existing.GoldColor);
    await expect(page.getByText(`already exists (${existing.ProfileCode}`)).toBeVisible();
    await expect(page.getByRole('status')).toContainText(`Open ${existing.ProfileCode}`);
  });

  await test.step('another metal type clears the details', async () => {
    await choose(page, 'Metal type', 'Platinum');
    await expect(page.getByLabel('Alloy')).toBeVisible();
    await expect(page.getByLabel('Standard purity')).toHaveValue('');
    await expect(page.getByLabel('Standard purity')).toBeEnabled();
  });

  await test.step('a looser purity range asks first', async () => {
    await page.goto(`/SystemSetup/MetalProfileEdit?id=${existing.ProfileId}`);
    await expect(page.getByLabel('Profile code')).toHaveValue(existing.ProfileCode);
    await expect(page.getByLabel('Profile code')).toBeDisabled();
    await expect(page.getByRole('combobox', { name: 'Metal type' })).toBeDisabled();
    await expect(page.getByRole('combobox', { name: 'Karat' })).toBeEnabled();
    await page.getByLabel('Min purity').fill(String(existing.MinPurity - 1));
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('dialog')).toContainText('Loosen the purity range?');
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByText('Unsaved')).toBeVisible();
  });
});

test('Metal Profile with transactions keeps its identity', async ({ page }) => {
  await signIn(page);
  await page.context().route('**/EditMetalProfile*', (route) => route.abort());
  await page.context().route('**/GetMetalProfileById?*', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    const data = { ...body.data, HasTransactions: true, IdentityLocked: true };
    await route.fulfill({ response, json: { ...body, data } });
  });

  const goldList = listOf(page, 1);
  await page.goto(LIST_URL);
  const { ProfileName } = (await (await goldList).json()).data.Items[0];
  await page.locator('tr', { hasText: ProfileName }).getByRole('button', { name: 'Edit' }).click();

  await expect(page.getByText('This profile has transactions')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Karat' })).toBeDisabled();
  await expect(page.getByRole('combobox', { name: 'Use as' })).toBeDisabled();
  await expect(page.getByLabel('Min purity')).toBeEnabled();
});

test('Metal Profile on the real server: create, duplicate, edit, history, status and delete', async ({
  page,
}) => {
  const code = testCode();
  const row = page.locator('tr', { hasText: code });
  const toast = page.locator('.ant-message');
  const create = page.getByRole('button', { name: 'Create', exact: true });

  const itemStates = async () => {
    const response = await page.request.get('/SystemSetup/ItemProfile/GetItemList', {
      params: { accountId: 1, businessUnitId: 1, search: code, page: 1, pageSize: 5 },
    });
    const { Items } = (await response.json()).data;
    return Items.map((item: { IsActive: boolean }) => item.IsActive);
  };

  const fillStone = async () => {
    for (const [label, option] of Object.entries(STONE)) {
      await page.getByRole('combobox', { name: label }).fill(option);
      await pick(page, option);
    }
    await page.getByLabel('Size from').fill('900');
    await page.getByLabel('Size to').fill('901');
  };

  await signIn(page);
  await page.goto(`${LIST_URL}?metalTypeId=2`);

  await test.step('create with an own code', async () => {
    await page.getByRole('button', { name: 'New profile' }).first().click();
    await fillStone();
    await page.getByLabel('Profile code').fill(code.toLowerCase());
    await expect(
      page.getByText('Diamond Lab-grown Trillion I1 K-L · 900.000–901.000'),
    ).toBeVisible();
    await create.click();
    await expect(toast).toContainText(`“${code}” created`);
    await expect(page).toHaveURL(/MetalProfile\?metalTypeId=2/);
    await expect(row).toContainText('900 – 901');
    expect(await itemStates()).toEqual([true]);
  });

  await test.step('the same stone again is refused by the server', async () => {
    await page.getByRole('button', { name: 'New profile' }).first().click();
    await fillStone();
    await expect(page.getByRole('status')).toContainText(`already exists (${code})`);
    await create.click();
    await expect(toast).toContainText('Edit that profile instead of creating a duplicate.');
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByRole('button', { name: 'Discard' }).click();
  });

  await test.step('edit the MM range', async () => {
    await searchList(page, 'Search profiles', code);
    await expect(page).toHaveURL(/[?&]q=/);
    await row.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('MM from').fill('90.5');
    await expect(page.getByRole('status')).toContainText('Enter both MM from and to');
    await page.getByLabel('MM to').fill('91');
    await expect(page.getByRole('status')).not.toContainText('Enter both MM');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(toast).toContainText(`“${code}” saved`);
    await expect(row).toContainText('90.5 – 91');
  });

  await test.step('the history shows the change', async () => {
    await row.getByRole('button', { name: 'Change history' }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toContainText('Range changed');
    await expect(drawer).toContainText('MM from — → 90.5; MM to — → 91');
    await drawer.getByRole('button', { name: 'Close' }).click();
  });

  await test.step('deactivating also deactivates the item', async () => {
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(toast).toContainText('deactivated');
    await expect(row).toContainText('Inactive');
    expect(await itemStates()).toEqual([false]);
  });

  await test.step('deleting also deletes the item', async () => {
    await row.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast).toContainText('deleted');
    await expect(row).toHaveCount(0);
    expect(await itemStates()).toEqual([]);
  });
});
