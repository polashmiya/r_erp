import { expect as baseExpect, test, type Page } from '@playwright/test';
import { fieldError } from '../support/form';
import { searchList } from '../support/list';
import { PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const DESIGN_URL = '/Production/CatalogDesign';
const LIST_URL = '/Production/BillOfMaterial';
const CREATE_URL = '/Production/BillOfMaterialCreate';
const EDIT_URL = '/Production/BillOfMaterialEdit';
const VIEW_URL = '/Production/BillOfMaterialView';
const WRITES = /\/Production\/(CreateBom|EditBom|DeleteBom|ToggleBomStatus|SetBomDefault)/;
const FAKE_ID = 999999999;
const REAL_ID = '20';
const GOLD = 'Gold 18K Yellow';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
const number = (page: Page, name: string | RegExp) => page.getByRole('spinbutton', { name });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const bomName = (page: Page) => page.getByRole('textbox', { name: 'BOM Name' });
const aside = (page: Page, title: string) =>
  page.locator('section, .ant-card').filter({ has: page.getByRole('heading', { name: title }) });

async function choose(page: Page, label: string, text: string) {
  await field(page, label).click();
  await optionsOf(page).filter({ hasText: text }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

async function find(page: Page, label: string, term: string) {
  await field(page, label).click();
  await field(page, label).fill(term);
  await optionsOf(page).filter({ hasText: term }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

async function search(page: Page, label: string, endpoint: string, text: string) {
  const answer = page.waitForResponse(
    (r) => r.url().includes(endpoint) && new URL(r.url()).searchParams.get('search') === text,
  );
  await searchList(page, label, text);
  await answer;
}

test('BOMs of a new design on the real server: create, copy, default, edit and delete', async ({
  page,
}) => {
  const own = testCode();
  const rows = page.locator('tbody tr.ant-table-row');
  const first = rows.filter({ hasNotText: `${own} second` });
  const second = rows.filter({ hasText: `${own} second` });
  const findOwn = () => search(page, 'Search BOMs', '/GetBomList', own);
  const remove = async (row: typeof first) => {
    await row.getByRole('button', { name: 'Delete' }).click();
    await dialog(page).getByRole('button', { name: 'Delete' }).click();
  };

  await signIn(page);

  await test.step('a design to make the BOM for', async () => {
    await page.goto(`${DESIGN_URL}Create`);
    await page.getByRole('textbox', { name: 'Design Code' }).fill(own);
    await page.getByRole('textbox', { name: 'Design Name' }).fill(`ZZT smoke ${own}`);
    const minor = field(page, 'Item Minor Category');
    await expect(minor).toBeEnabled();
    await minor.click();
    await expect(optionsOf(page).first()).toBeVisible();
    await minor.press('Enter');
    await page.getByRole('checkbox', { name: 'Gold', exact: true }).check();
    await button(page, 'Create').click();
    await expect(toast(page)).toContainText('created');
  });

  await test.step('create with materials, wastage and overhead', async () => {
    await page.goto(CREATE_URL);
    await find(page, 'Design', own);
    await expect(page.getByText('Required metals: Gold')).toBeVisible();
    await find(page, 'Search materials', 'GL-0002');
    await find(page, 'Search materials', 'DM-0003');
    await number(page, `Qty / Lot: ${GOLD}`).fill('0.545');
    await number(page, /^Qty \/ Lot: Diamond/).fill('0.41');
    await number(page, /^Pieces: Diamond/).fill('11');
    await expect(page.getByText(/Average .* is outside this/).first()).toBeVisible();
    await number(page, /^Qty \/ Lot: Diamond/).fill('0.041');
    await expect(page.getByText('avg 0.0037 ct')).toBeVisible();
    await expect(page.getByText(/Average .* is outside this/)).toHaveCount(0);
    await button(page, 'Add output or wastage').click();
    await number(page, 'Qty / %: Output 1').fill('6.4');
    await button(page, 'Add overhead').click();
    await choose(page, 'Account Head: Overhead 1', 'Cost of sales');
    await number(page, 'Rate: Overhead 1').fill('2000');
    await expect(aside(page, 'Weight').last()).toContainText('0.580 g');
    await expect(aside(page, 'Standard cost').last()).toContainText('2,000.00');

    const sent = page.waitForResponse((r) => r.url().includes('/CreateBom'));
    await button(page, 'Create').click();
    const answer = await sent;
    expect(answer.request().postDataJSON()).toMatchObject({
      TargetType: 'Design',
      BomName: '',
      LotSize: 1,
      Materials: [
        { Quantity: 0.545, Pieces: null, TolerancePct: 3 },
        { Quantity: 0.041, Pieces: 11, TolerancePct: 5 },
      ],
      Outputs: [{ OutputType: 'Wastage', WastagePct: 6.4, ItemId: null, Quantity: null }],
      Overheads: [{ Basis: 'Unit', Rate: 2000 }],
    });
    expect((await answer.json()).success).toBe(true);
    await expect(toast(page)).toContainText('created');
  });

  await test.step('the first one is the default and its details are complete', async () => {
    await expect(heading(page, 'Bill of Material')).toBeVisible();
    await findOwn();
    await expect(rows).toHaveCount(1);
    await expect(first).toContainText('Default');
    await expect(first).toContainText('2,000.00');
    await first.getByRole('button', { name: 'View', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(VIEW_URL));
    await expect(page.getByText('Metal to issue / lot')).toBeVisible();
    await expect(page.getByRole('cell', { name: `${GOLD} Wastage (Loss)` })).toBeVisible();
  });

  await test.step('a copy with another name', async () => {
    await button(page, 'Copy as new').click();
    await expect(number(page, `Qty / Lot: ${GOLD}`)).toHaveValue('0.545');
    await expect(bomName(page)).toHaveValue('');
    await bomName(page).fill(`${own} second`);
    await button(page, 'Create').click();
    await expect(toast(page)).toContainText('created');
    await page.goto(LIST_URL);
    await findOwn();
    await expect(rows).toHaveCount(2);
    await expect(second).not.toContainText('Default');
  });

  await test.step('the default is locked until another one takes its place', async () => {
    await expect(first.getByRole('button', { name: /^Delete: / })).toBeDisabled();
    await expect(first.getByRole('switch')).toBeDisabled();
    await second.getByRole('button', { name: 'Set as default' }).click();
    await expect(toast(page)).toContainText('is now the default BOM');
    await expect(second).toContainText('Default');
    await expect(first.getByRole('switch')).toBeEnabled();
  });

  await test.step('edit keeps the design and saves the new weight', async () => {
    await second.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(heading(page, /^Edit BOM-/)).toBeVisible();
    await expect(field(page, 'Design')).toBeDisabled();
    await number(page, `Qty / Lot: ${GOLD}`).fill('1.545');
    await button(page, 'Save changes').click();
    await expect(toast(page)).toContainText('saved');
    await findOwn();
    await expect(second).toContainText('1.553 g');
  });

  await test.step('switch off and delete everything', async () => {
    await first.getByRole('switch').click();
    await expect(first).toContainText('Inactive');
    await remove(first);
    await expect(rows).toHaveCount(1);
    await remove(second);
    await expect(rows).toHaveCount(0);
    await page.goto(DESIGN_URL);
    await search(page, 'Search designs', '/GetDesignList', own);
    await expect(rows).toHaveCount(1);
    await remove(rows);
    await expect(rows).toHaveCount(0);
  });
});

test('BOM form and list with faked writes: checks, own item and a BOM in production', async ({
  page,
}) => {
  const context = page.context();
  const sent: string[] = [];
  await context.route(WRITES, (route) => {
    sent.push(new URL(route.request().url()).pathname.split('/').at(-1)!);
    return route.fulfill({
      json: { success: false, message: 'ZZT refused', data: { Errors: ['ZZT refused'] } },
    });
  });

  await signIn(page);
  await page.goto(CREATE_URL);

  await test.step('nothing is sent without a target or with a lot of 0', async () => {
    await number(page, 'Lot Size').fill('0');
    await button(page, 'Create').click();
    await expect(fieldError(page, 'Design is required')).toBeVisible();
    await expect(fieldError(page, 'Lot Size must be more than 0')).toBeVisible();
    await expect(button(page, 'Add output or wastage')).toBeDisabled();
    expect(sent).toHaveLength(0);
    await number(page, 'Lot Size').fill('2');
  });

  await test.step('the item of the BOM leaves its own materials', async () => {
    await find(page, 'Search materials', 'GL-0002');
    await find(page, 'Search materials', '0067238891183');
    await number(page, `Qty / Lot: ${GOLD}`).fill('1');
    await choose(page, 'BOM For', 'Inventory Item');
    await expect(field(page, 'Item')).toBeDisabled();
    await choose(page, 'Item Type', 'Finished/Trading Goods');
    await find(page, 'Item', '0067238891183');
    await expect(toast(page)).toContainText('is removed from the materials');
    await expect(number(page, /^Qty \/ Lot: /)).toHaveCount(1);
  });

  await test.step('wastage follows its material; scrap asks for an item', async () => {
    await button(page, 'Add output or wastage').click();
    await expect(number(page, 'Qty / %: Output 1')).toBeVisible();
    await choose(page, 'Type: Output 1', 'Recoverable Scrap');
    await expect(field(page, 'From Material / Output Item: Output 1')).toHaveValue('');
    await choose(page, 'Type: Output 1', 'Wastage (Loss)');
    await button(page, `Remove: ${GOLD}`).click();
    await expect(field(page, 'Type: Output 1')).toHaveCount(0);
  });

  await test.step('a refused save lists what the server found', async () => {
    await button(page, 'Create').click();
    await expect(toast(page)).toContainText('ZZT refused');
    expect(sent).toEqual(['CreateBom']);
    const alert = page.getByRole('alert').filter({ hasText: 'Fix these before saving' });
    await expect(alert).toContainText(/material/i);
    await find(page, 'Search materials', 'GL-0002');
    await number(page, `Qty / Lot: ${GOLD}`).fill('1');
    await expect(alert).toHaveCount(0);
  });

  await test.step('a BOM in production is locked and opens in view only', async () => {
    const reason = 'ZZT job cards are running';
    const Actions = {
      RunningJobCards: 2,
      IsInProduction: true,
      CanEdit: false,
      EditBlockedReason: reason,
      CanSetDefault: false,
      SetDefaultBlockedReason: reason,
      CanDelete: false,
      DeleteBlockedReason: reason,
      CanDeactivate: false,
      DeactivateBlockedReason: reason,
      InfoNote: 'ZZT note',
    };
    await context.route(/\/(GetBomList|GetBomById)/, async (route) => {
      const url = route.request().url().replace(String(FAKE_ID), REAL_ID);
      const { data, ...answer } = await (await route.fetch({ url })).json();
      const lock = (bom: object) => ({ ...bom, BomId: FAKE_ID, Actions });
      return route.fulfill({
        json: {
          ...answer,
          data: data.Items ? { ...data, Items: data.Items.map(lock) } : lock(data),
        },
      });
    });
    await page.goto(LIST_URL);
    const row = page.locator('tbody tr.ant-table-row').first();
    await expect(row).toContainText('In production · 2 job cards');
    await expect(row.getByRole('button', { name: `Edit: ${reason}` })).toBeDisabled();
    await expect(row.getByRole('button', { name: `Delete: ${reason}` })).toBeDisabled();
    await expect(row.getByRole('switch')).toBeDisabled();

    await page.goto(`${EDIT_URL}?id=${REAL_ID}`);
    await expect(page).toHaveURL(new RegExp(`${VIEW_URL}\\?id=${FAKE_ID}`));
    await expect(page.getByText('ZZT note')).toBeVisible();
    await expect(button(page, 'Edit')).toHaveCount(0);
    await expect(button(page, 'Set as default')).toHaveCount(0);
    await expect(button(page, 'Copy as new')).toBeVisible();
  });
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('BOM on a phone: materials, wastage and overhead are added in a sheet', async ({ page }) => {
    const phone = phoneForm(page);
    const { sheet, tab, problems, rows: lines, choose: pick, closeSheet } = phone;
    await page
      .context()
      .route(WRITES, (route) =>
        route.fulfill({ json: { success: false, message: 'ZZT refused', data: null } }),
      );
    await signIn(page);
    await page.goto(CREATE_URL);
    await phone.button('Create').click();
    await expect(problems).toContainText('Design is required');
    await pick('BOM For', 'Inventory Item');
    await pick('Item Type', 'Finished/Trading Goods');
    await pick('Item', '', '0067238891183');
    await expect(problems).toHaveCount(0);

    await tab(/^Other costs/).click();
    await expect(phone.add('Add output or wastage')).toBeDisabled();
    await tab(/^Materials/).click();
    await phone.add('Add material').click();
    await pick('Material', GOLD, 'GL-0002');
    await sheet.getByLabel(/^Qty/).fill('2');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await closeSheet();
    await expect(lines.filter({ visible: true })).toContainText(['2 g']);

    await tab(/^Other costs/).click();
    await phone.add('Add output or wastage').click();
    await sheet.getByLabel(/^Qty/).fill('3');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(sheet.getByRole('status')).toContainText('Output 1 added');
    await closeSheet();
    await phone.add('Add overhead').click();
    await pick('Account Head');
    await sheet.getByLabel(/^Rate/).fill('10');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await closeSheet();
    await expect(tab(/^Other costs \(2\)/)).toBeVisible();

    const body = page.waitForRequest(/CreateBom$/);
    await phone.button('Create').click();
    expect((await body).postDataJSON()).toMatchObject({
      Materials: [{ Quantity: 2 }],
      Outputs: [{ OutputType: 'Wastage', WastagePct: 3 }],
      Overheads: [{ Rate: 10 }],
    });
  });
});
