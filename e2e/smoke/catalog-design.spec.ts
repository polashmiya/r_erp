import { expect as baseExpect, test, type Page } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Production/CatalogDesign';
const CREATE_URL = '/Production/CatalogDesignCreate';
const EDIT_URL = '/Production/CatalogDesignEdit';
const WRITES = /\/Production\/(Create|Edit|Delete|Toggle|Upload|Remove|Import)Design/;
const FAKE_ID = 999999999;
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const picture = {
  name: 'zzt-design.png',
  mimeType: 'image/png',
  buffer: Buffer.from(PNG, 'base64'),
};

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const code = (page: Page) => page.getByRole('textbox', { name: 'Design Code' });
const nameOf = (page: Page) => page.getByRole('textbox', { name: 'Design Name' });
const metal = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true });
const amount = (page: Page, label: string) =>
  page.getByRole('spinbutton', { name: label, exact: true });
const rowOf = (page: Page, text: string) => page.locator('tbody tr', { hasText: text });
const save = (page: Page, name = 'Create') => page.getByRole('button', { name, exact: true });
const errors = (page: Page) => page.locator('.ant-form-item-explain-error');

async function chooseMinor(page: Page) {
  const minor = page.getByRole('combobox', { name: 'Item Minor Category' });
  await expect(minor).toBeEnabled();
  await minor.click();
  await expect(optionsOf(page).first()).toBeVisible();
  await minor.press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
  return (await page.locator('.ant-form-item', { has: minor }).innerText()).split('\n').at(-1)!;
}

async function search(page: Page, text: string) {
  const answer = page.waitForResponse(
    (r) =>
      r.url().includes('/GetDesignList') && new URL(r.url()).searchParams.get('search') === text,
  );
  await page.getByLabel('Search designs').fill(text);
  await answer;
}

async function remove(page: Page, text: string) {
  await rowOf(page, text).getByRole('button', { name: 'Delete' }).click();
  await dialog(page).getByRole('button', { name: 'Delete' }).click();
}

async function openImport(page: Page, file: string | { name: string; text: string }) {
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await page
    .locator('.ant-modal input[type=file]')
    .setInputFiles(
      typeof file === 'string'
        ? file
        : { name: file.name, mimeType: 'text/csv', buffer: Buffer.from(file.text) },
    );
}

test('One design on the real server: create, edit, image, export, import and delete', async ({
  page,
}) => {
  const own = testCode();
  const name = `ZZT smoke ${own}`;
  const row = rowOf(page, name);
  let minor = '';

  await signIn(page);

  await test.step('create with metals, stones and an image', async () => {
    await page.goto(CREATE_URL);
    await expect(page.getByText(/Leave blank to use the next code DSN-/)).toBeVisible();
    await code(page).fill(own.toLowerCase());
    await expect(code(page)).toHaveValue(own);
    await nameOf(page).fill(name);
    minor = await chooseMinor(page);
    await metal(page, 'Gold').check();
    await metal(page, 'Ruby').check();
    await amount(page, 'Approx. weight: Gold').fill('1.5');
    await amount(page, 'Pieces: Ruby').fill('4');
    await amount(page, 'Approx. weight: Ruby').fill('50');
    await expect(page.getByRole('status').filter({ hasText: 'Est. gross' })).toContainText(
      'Gold 1.500 g · Ruby 4 pcs · 50 cent · Est. gross weight ≈ 1.600 g',
    );
    await expect(page.getByRole('cell', { name: '12.5 cent' })).toBeVisible();
    await page.locator('input[type=file]').setInputFiles(picture);
    const sent = page.waitForRequest((r) => r.url().includes('/CreateDesign'));
    const uploaded = page.waitForResponse((r) => r.url().includes('/UploadDesignImage'));
    await save(page).click();
    expect((await sent).postDataJSON()).toMatchObject({
      DesignCode: own,
      DesignName: name,
      ApproxAmounts: [
        { ApproxWeight: 1.5, ApproxPieces: null },
        { ApproxWeight: 0.5, ApproxPieces: 4 },
      ],
    });
    expect((await (await uploaded).json()).success).toBe(true);
    await expect(toast(page)).toContainText('created');
  });

  await test.step('the list and the details show it', async () => {
    await expect(heading(page, 'Catalog Design')).toBeVisible();
    await search(page, own);
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('≈ 1.600 g');
    await expect(row.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
    await row.getByRole('button', { name: 'View', exact: true }).click();
    await expect(dialog(page)).toContainText('Gold 1.500 g · Ruby 4 pcs · 50 cent');
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('the exported file is read back and its code refused', async () => {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^Design_\d{8}\.xlsx$/);
    const path = test.info().outputPath('designs.xlsx');
    await file.saveAs(path);
    await openImport(page, path);
    await expect(dialog(page)).toContainText('0 of 1 rows are ready');
    await expect(dialog(page).locator('tbody')).toContainText(name);
    await expect(dialog(page).locator('tbody')).toContainText('Duplicate Design Code');
    await expect(dialog(page).getByRole('button', { name: /^Import 0/ })).toBeDisabled();
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('edit keeps the code and removes the image', async () => {
    await row.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(heading(page, `Edit ${own}`)).toBeVisible();
    await expect(amount(page, 'Pieces: Ruby')).toHaveValue('4');
    await metal(page, 'Ruby').uncheck();
    await page.getByLabel('Specification Notes').fill('ZZT smoke note');
    await page.getByRole('button', { name: 'Remove image' }).click();
    const removed = page.waitForResponse((r) => r.url().includes('/RemoveDesignImage'));
    await save(page, 'Save changes').click();
    expect((await (await removed).json()).success).toBe(true);
    await expect(toast(page)).toContainText('saved');
    await expect(row).toContainText('ZZT smoke note');
    await expect(row).toContainText('≈ 1.500 g');
    await expect(row.locator('img')).toHaveCount(0);
  });

  await test.step('switch off and delete', async () => {
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(toast(page)).toContainText('deactivated');
    await expect(row).toContainText('Inactive');
    await remove(page, name);
    await expect(toast(page)).toContainText('deleted');
    await expect(row).toHaveCount(0);
  });

  await test.step('import takes the good row only', async () => {
    const text = [
      'Design Name,Item Subcategory,Item Minor Category,Required Metals,Status',
      `${name} in,Ornaments(All Kinds),${minor},"Gold, Ruby",Inactive`,
      `${name} out,Nope,Nope,Copper,Maybe`,
    ].join('\r\n');
    await openImport(page, { name: 'designs.csv', text });
    await expect(dialog(page)).toContainText('1 of 2 rows are ready');
    await expect(rowOf(page, `${name} in`)).toContainText('Ready');
    await expect(rowOf(page, `${name} in`)).toContainText('Automatic');
    await expect(rowOf(page, `${name} out`)).toContainText("Metal 'Copper' not found");
    await dialog(page).getByRole('button', { name: 'Import 1 design' }).click();
    await expect(toast(page)).toContainText('1 design imported');
    await search(page, name);
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('Gold, Ruby');
    await expect(row).toContainText('Inactive');
    await remove(page, name);
    await expect(row).toHaveCount(0);
  });
});

test('Design form and list with faked writes: checks, copy, a linked item and refusals', async ({
  page,
}) => {
  const context = page.context();
  const sent: string[] = [];
  const answers: Record<string, object> = {
    CreateDesign: {
      success: true,
      data: { DesignId: FAKE_ID, DesignCode: 'ZZT-1', DesignName: 'ZZT' },
    },
    UploadDesignImage: { success: false, message: 'ZZT image refused' },
    DeleteDesign: { success: false, message: 'ZZT used in a bill of material' },
  };
  await context.route(WRITES, (route) => {
    const action = new URL(route.request().url()).pathname.split('/').at(-1)!;
    sent.push(action);
    const answer = answers[action];
    return answer ? route.fulfill({ json: answer }) : route.abort();
  });

  await signIn(page);
  await page.goto(LIST_URL);
  const first = page.locator('tbody tr.ant-table-row').first();
  await expect(first).toBeVisible();

  await test.step('a refused delete keeps the row', async () => {
    const taken = await first.locator('.erp-master-name').innerText();
    await first.getByRole('button', { name: 'Delete' }).click();
    await dialog(page).getByRole('button', { name: 'Delete' }).click();
    await expect(toast(page)).toContainText('ZZT used in a bill of material');
    await expect(first).toContainText(taken);
    await expect(dialog(page)).toHaveCount(0);
  });

  await test.step('a filter opens the next one', async () => {
    await page.getByRole('button', { name: 'Show filters' }).click();
    const filter = (name: string) => page.getByRole('combobox', { name, exact: true });
    await expect(filter('Item Subcategory')).toHaveCount(0);
    await filter('Item Category').click();
    const byCategory = page.waitForResponse((r) =>
      /GetDesignList.*itemCategoryId=\d/.test(r.url()),
    );
    await optionsOf(page).filter({ hasText: 'Ornaments' }).first().click();
    expect((await (await byCategory).json()).success).toBe(true);
    await expect(filter('Item Subcategory')).toBeVisible();
    const byMetal = page.waitForResponse((r) => /GetDesignList.*metalId=\d/.test(r.url()));
    await filter('Metal').click();
    await optionsOf(page).filter({ hasText: 'Ruby' }).click();
    expect((await (await byMetal).json()).success).toBe(true);
  });

  await test.step('a copy starts without the code', async () => {
    await page.goto(LIST_URL);
    const copied = await first.locator('.erp-master-name').innerText();
    await first.getByRole('button', { name: 'Copy to a new design' }).click();
    await expect(heading(page, 'New design')).toBeVisible();
    await expect(nameOf(page)).toHaveValue(copied);
    await expect(code(page)).toHaveValue('');
  });

  await test.step('nothing is sent while a field is missing or wrong', async () => {
    await page.goto(CREATE_URL);
    await expect(metal(page, 'Gold')).toBeVisible();
    await save(page).click();
    await expect(errors(page).filter({ hasText: 'Design Name is required' })).toBeVisible();
    await expect(errors(page).filter({ hasText: 'Required Metals is required' })).toBeVisible();
    await code(page).fill('ZZ');
    await expect(errors(page).filter({ hasText: 'Use 3 to 16 characters' })).toBeVisible();
    await code(page).fill('DSN-014');
    await expect(errors(page).filter({ hasText: /exist/i })).toBeVisible();
    await code(page).fill('');
    await nameOf(page).fill('ZZT smoke');
    await chooseMinor(page);
    await metal(page, 'Diamond').check();
    await amount(page, 'Pieces: Diamond').fill('3');
    await save(page).click();
    await expect(errors(page)).toContainText(
      'Diamond: Enter both pieces and weight, or leave both blank',
    );
    expect(sent).not.toContain('CreateDesign');
  });

  await test.step('a refused image leaves the saved design open; a linked one is locked', async () => {
    const linked = {
      DesignId: FAKE_ID,
      DesignCode: 'ZZT-1',
      DesignName: 'ZZT linked',
      ItemCategoryId: 1,
      ItemCategoryName: 'ZZT',
      ItemSubCategoryId: 1,
      ItemSubCategoryName: 'ZZT',
      ItemMinorCategoryId: 1,
      ItemMinorCategoryName: 'ZZT',
      ItemId: FAKE_ID,
      IsItemLinked: true,
      IsActive: true,
      Metals: [],
    };
    await context.route(/\/GetDesignById/, (route) =>
      route.fulfill({ json: { success: true, data: linked } }),
    );
    await amount(page, 'Approx. weight: Diamond').fill('9');
    await page.locator('input[type=file]').setInputFiles(picture);
    await save(page).click();
    await expect(toast(page)).toContainText('its image is not: ZZT image refused');
    await expect(page).toHaveURL(new RegExp(`${EDIT_URL}\\?id=${FAKE_ID}`));
    await expect(code(page)).toBeDisabled();
    await expect(page.getByRole('link', { name: 'Open the item' })).toHaveAttribute(
      'href',
      new RegExp(`id=${FAKE_ID}`),
    );
  });
});
