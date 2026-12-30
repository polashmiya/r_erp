import { expect as baseExpect, test, type Page } from '@playwright/test';
import { chooseFilter, filterChip, searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/SystemSetup/ItemProfile';
const CREATE_URL = '/SystemSetup/ItemProfileCreate';
const NAME = 'ZZT smoke item';
const BARCODE = 'ZZT-SMOKE-ITEM';
const FAKE_ID = 999999990;
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const picture = (name: string) => ({
  name,
  mimeType: 'image/png',
  buffer: Buffer.from(PNG, 'base64'),
});

const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });

const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');

const select = (page: Page, label: string) =>
  page.getByRole('combobox', { name: label, exact: true });

const chooseFirst = async (page: Page, label: string) => {
  await select(page, label).click();
  await expect(optionsOf(page).first()).toBeVisible();
  await select(page, label).press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
};

const chooseNext = async (page: Page, label: string) => {
  await select(page, label).click();
  await expect(optionsOf(page).first()).toBeVisible();
  await select(page, label).press('ArrowDown');
  await select(page, label).press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
};

const choose = async (page: Page, label: string, option: string) => {
  await select(page, label).fill(option);
  await optionsOf(page).getByText(option, { exact: true }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
};

const search = async (page: Page, text: string) => {
  const answer = page.waitForResponse(
    (r) => new URL(r.url()).searchParams.get('search') === text && r.url().includes('/GetItemList'),
  );
  await searchList(page, 'Search items', text);
  await answer;
};

const fillRequired = async (page: Page) => {
  await page.getByRole('textbox', { name: 'Item name' }).fill(NAME);
  await chooseFirst(page, 'Item type');
  await choose(page, 'Department', 'PB_Department');
  await choose(page, 'Category', 'Coffee');
  await chooseFirst(page, 'Sub category');
  await chooseFirst(page, 'Minor category');
  await chooseFirst(page, 'Unit');
  await page.getByLabel('Cost price').fill('80');
  await page.getByRole('spinbutton', { name: 'Sales price' }).fill('100');
};

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

test('Item list on the real server: paging, sorting, filters and the export limit', async ({
  page,
}) => {
  await signIn(page);

  await test.step('the list is paged and sorted by the server and too long to export', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetItemList?'));
    await page.goto(LIST_URL);
    const response = await list;
    const params = new URL(response.url()).searchParams;
    expect(params.get('businessUnitId')).toBeTruthy();
    expect(params.get('pageSize')).toBe('25');
    expect((await response.json()).success).toBe(true);
    await expect(heading(page, 'Item Profile')).toBeVisible();
    await page.getByRole('button', { name: 'Export' }).click();
    await expect(page.locator('.ant-message')).toContainText(
      'Only 10,000 items can be exported at once',
    );
    const sorted = page.waitForResponse((r) => r.url().includes('sortKey=salesPrice'));
    await page.getByRole('columnheader', { name: 'Sales price' }).click();
    const prices = (await (await sorted).json()).data.Items.map(
      (item: { SalesPrice: number }) => item.SalesPrice,
    );
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  await test.step('filters are applied by the server', async () => {
    const ranged = page.waitForResponse((r) => r.url().includes('stockTo=5'));
    await chooseFilter(page, 'Stock', { text: 'Custom range' });
    await filterChip(page, 'Stock quantity').click();
    const range = page.getByRole('dialog', { name: 'Stock quantity' });
    await range.getByLabel('From').fill('2');
    await range.getByLabel('To').fill('5');
    await range.getByLabel('To').press('Enter');
    const items: { CurrentStock: number }[] = (await (await ranged).json()).data.Items;
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.CurrentStock >= 2 && item.CurrentStock <= 5)).toBe(true);
  });
});

test('One test item on the real server: image, files, view, copy and status', async ({ page }) => {
  const row = page
    .locator('tr')
    .filter({ has: page.locator('.erp-master-name').getByText(NAME, { exact: true }) });
  const toast = page.locator('.ant-message');
  const file = `${testCode()}.png`;

  await signIn(page);
  await page.goto(LIST_URL);
  await search(page, NAME);
  await expect(row.or(page.getByText('Nothing matches')).first()).toBeVisible();

  if ((await row.count()) === 0) {
    await test.step('create once, inactive', async () => {
      await page.getByRole('button', { name: 'New item' }).first().click();
      await fillRequired(page);
      await page.getByRole('textbox', { name: 'Barcode', exact: true }).fill(BARCODE);
      await page.getByRole('switch', { name: 'Active', exact: true }).click();
      await page.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(toast).toContainText('created');
    });
  }
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(BARCODE);

  await test.step('a filtered list is exported', async () => {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    expect((await download).suggestedFilename()).toMatch(/^Item_Profile_\d{8}\.xlsx$/);
  });

  await test.step('edit: files, notes and the image', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(heading(page, `Edit ${NAME}`)).toBeVisible();
    await page.locator('input[type=file]').last().setInputFiles(picture(file));
    await expect(toast).toContainText('Attachments uploaded');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Download ${file}` }).click();
    expect((await download).suggestedFilename()).toBe(file);
    await page.getByRole('button', { name: `Remove ${file}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast).toContainText('Attachment removed');

    await page.getByLabel('Notes').fill(`ZZT note ${file}`);
    await page.locator('input[type=file]').first().setInputFiles(picture('zzt-item.png'));
    const uploaded = page.waitForResponse((r) => r.url().includes('/UploadItemImage'));
    await page.getByRole('button', { name: 'Save changes' }).click();
    expect((await (await uploaded).json()).success).toBe(true);
    await expect(toast).toContainText('saved');
    await expect(row).toHaveCount(1);
  });

  await test.step('the view page shows the details and the stock', async () => {
    await row.getByRole('button', { name: 'View' }).click();
    await expect(heading(page, NAME)).toBeVisible();
    await expect(page.locator('img[src^="/Document/View/"]')).not.toHaveJSProperty(
      'naturalWidth',
      0,
    );
    await expect(page.getByText(`ZZT note ${file}`)).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Opening stock' })).toBeVisible();
  });

  await test.step('a copy cannot take the same barcode', async () => {
    await page.getByRole('button', { name: 'Copy as new' }).click();
    await expect(heading(page, 'New item')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Item name' })).toHaveValue(NAME);
    await expect(page.getByRole('textbox', { name: 'Barcode', exact: true })).toHaveValue('');
    await page.getByRole('textbox', { name: 'Barcode', exact: true }).fill(BARCODE);
    await page.getByRole('switch', { name: 'Active', exact: true }).click();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('This Barcode already exists.').first()).toBeVisible();
  });

  await test.step('the image is removed again', async () => {
    await page.goto(LIST_URL);
    await search(page, NAME);
    await expect(row).toHaveCount(1);
    await row.getByRole('button', { name: 'Edit' }).click();
    await page.getByRole('button', { name: 'Remove image' }).click();
    const removed = page.waitForResponse((r) => r.url().includes('/RemoveItemImage'));
    await page.getByRole('button', { name: 'Save changes' }).click();
    expect((await (await removed).json()).success).toBe(true);
    await expect(toast).toContainText('saved');
  });

  await test.step('stock by warehouse opens from the row', async () => {
    await expect(row).toHaveCount(1);
    await row.getByRole('button', { name: 'Stock by warehouse' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('columnheader', { name: 'Opening stock' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).first().click();
    await expect(dialog).toHaveCount(0);
  });

  await test.step('the item ends inactive', async () => {
    await row.getByRole('switch', { name: 'Activate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” activated`);
    await row.getByRole('switch', { name: 'Deactivate', exact: true }).click();
    await expect(toast).toContainText(`“${NAME}” deactivated`);
    await expect(row).toContainText('Inactive');
  });
});

test('Item form with blocked writes: checks, dependent fields, prices and managed items', async ({
  page,
}) => {
  const context = page.context();
  const writes: string[] = [];
  await context.route(/\/(EditItem|ToggleItemStatus|UploadItemImage|RemoveItemImage)/, (route) => {
    writes.push(route.request().url());
    return route.abort();
  });
  await context.route(/\/CreateItem/, (route) =>
    route.fulfill({
      json: { success: true, data: { ItemId: FAKE_ID, ItemName: NAME, ItemCode: BARCODE } },
    }),
  );
  const barcode = page.getByRole('textbox', { name: 'Barcode', exact: true });
  const create = page.getByRole('button', { name: 'Create', exact: true });

  await signIn(page);
  await page.goto(CREATE_URL);
  await expect(heading(page, 'New item')).toBeVisible();

  await test.step('nothing is sent while a field is missing or wrong', async () => {
    await create.click();
    await expect(page.getByText('Item name is required')).toBeVisible();
    await expect(page.getByText('Minor category is required')).toBeVisible();
    await barcode.fill('ZZT 1');
    await expect(page.getByText('Barcode is not valid')).toBeVisible();
  });

  await test.step('the classification follows its parent', async () => {
    await expect(select(page, 'Category')).toBeDisabled();
    await expect(select(page, 'Minor category')).toBeDisabled();
    await fillRequired(page);
    await expect(select(page, 'Minor category')).toBeEnabled();
    await chooseNext(page, 'Category');
    await expect(select(page, 'Minor category')).toBeDisabled();
    await chooseFirst(page, 'Sub category');
    await chooseFirst(page, 'Minor category');
  });

  await test.step('prices are checked and calculated', async () => {
    await page.getByRole('spinbutton', { name: 'Sales price' }).fill('70');
    await expect(
      page.getByText('The sales price cannot be below the cost price').first(),
    ).toBeVisible();
    await select(page, 'Calculate from').click();
    await optionsOf(page).filter({ hasText: 'Cost price plus' }).click();
    await page.getByRole('spinbutton', { name: 'Percent or amount' }).fill('25');
    await expect(page.getByRole('spinbutton', { name: 'Sales price' })).toHaveValue('100');
    await expect(page.getByText('25.00 %')).toBeVisible();
  });

  await test.step('the alternate unit needs a quantity and a child item its master', async () => {
    await chooseFirst(page, 'Alternate unit');
    await page.getByRole('switch', { name: 'Child item' }).click();
    await create.click();
    await expect(page.getByText('Choose a unit that differs from the main unit')).toBeVisible();
    await expect(
      page.locator('.ant-form-item-explain-error', { hasText: /^Quantity in one .* is required$/ }),
    ).toBeVisible();
    await expect(page.getByText('Master item is required')).toBeVisible();
    await page.getByRole('switch', { name: 'Child item' }).click();
    await chooseNext(page, 'Alternate unit');
    await page.getByLabel(/^Quantity in one/).fill('12');
  });

  await test.step('the server makes the barcode when asked', async () => {
    await page.getByRole('switch', { name: 'Generate the barcode' }).click();
    await expect(barcode).toBeDisabled();
    const sent = page.waitForRequest((r) => r.url().includes('/CreateItem'));
    await create.click();
    expect((await sent).postDataJSON()).toMatchObject({
      ItemName: NAME,
      BarCode: null,
      IsAutoBarcode: true,
      CostPrice: 80,
      SalesPrice: 100,
      AltUomConversionQty: 12,
      IsChildItem: false,
      MasterItemId: null,
    });
    await expect(page.locator('.ant-message')).toContainText('created');
  });

  await test.step('an item of a metal profile keeps its locked fields and status', async () => {
    await page.goto(LIST_URL);
    await search(page, 'GL-0003');
    const managed = page.locator('tbody tr', { hasText: 'Managed by GL-0003' });
    await expect(managed).toHaveCount(1);
    await managed.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(page.locator('.ant-message')).toContainText('managed by profile GL-0003');
    await managed.getByRole('button', { name: 'Edit' }).click();
    await expect(page.getByRole('link', { name: 'Open GL-0003' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Item name' })).toBeDisabled();
    await expect(barcode).toBeDisabled();
    await expect(select(page, 'Item type')).toBeDisabled();
    await expect(select(page, 'Unit')).toBeDisabled();
    await expect(page.getByRole('switch', { name: 'Active', exact: true })).toBeDisabled();
    await expect(page.getByRole('spinbutton', { name: 'Sales price' })).toBeEnabled();
    expect(writes).toEqual([]);
  });
});
