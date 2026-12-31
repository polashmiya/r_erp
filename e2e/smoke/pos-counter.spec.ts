import { expect as baseExpect, test, type Page, type Request } from '@playwright/test';
import { chooseFilter, filterChip, searchList } from '../support/list';
import { PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/POS/CounterSetup';
const CREATE_URL = '/POS/CounterCreate';
const NAME = 'ZZT smoke counter';
const FAKE_ID = 999999999;
const WRITES = /\/POS\/(Create|Edit|Toggle|Assign|Bulk)/;

const fakeUser = (UserID: number, UserName: string) => ({
  UserID,
  UserName,
  EmployeeID: 0,
  RoleName: 'ZZT role',
  BranchID: 0,
  BranchName: '',
  AssignedCounterCount: 0,
  IsAssigned: false,
});
const USERS = [fakeUser(FAKE_ID, 'ZZT user one'), fakeUser(FAKE_ID - 1, 'ZZT user two')];

interface CounterBody {
  CounterName: string;
  BranchID: number;
  WarehouseID: number;
  LocationID: number | null;
  MessageID: number;
  IsActive: boolean;
  UserIds: number[];
}

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });
const counterRow = (page: Page) => page.locator('tbody tr', { hasText: 'ZZT' });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');

async function offerOnlyFakeUsers(page: Page) {
  await page
    .context()
    .route(/\/GetAssignableCounterUsers/, (route) =>
      route.fulfill({ json: { success: true, message: '', data: USERS } }),
    );
}

async function chooseFirst(page: Page, label: string) {
  await page.getByRole('combobox', { name: label }).click();
  await optionsOf(page).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

async function chooseUser(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Users' }).click();
  await optionsOf(page).filter({ hasText: name }).click();
  await page.getByRole('combobox', { name: 'Users' }).press('Escape');
  await expect(optionsOf(page)).toHaveCount(0);
}

async function fillCounter(page: Page) {
  await page.getByLabel('Counter name').fill(NAME);
  await chooseFirst(page, 'Branch');
  await chooseFirst(page, 'Warehouse');
  await chooseFirst(page, 'Message');
  await page.getByRole('switch', { name: 'Active', exact: true }).click();
  await chooseUser(page, 'ZZT user one');
}

async function findCounter(page: Page) {
  const answer = page.waitForResponse((r) => r.url().includes('search=ZZT'));
  await page.goto(LIST_URL);
  await searchList(page, 'Search counters', NAME);
  await answer;
  await expect(counterRow(page)).toHaveCount(1);
}

async function switchTo(page: Page, action: string, result: string) {
  await counterRow(page).getByRole('switch', { name: action, exact: true }).click();
  await expect(toast(page)).toContainText(`” ${result}`);
}

async function fakeCounterServer(page: Page) {
  let saved: (CounterBody & { CounterID: number }) | undefined;
  const counter = () =>
    saved && {
      ...saved,
      CounterCode: 'ZZT',
      BranchName: 'ZZT branch',
      WarehouseName: 'ZZT warehouse',
      LocationName: null,
      MessageText: 'ZZT message',
      UserCount: saved.UserIds.length,
      UserNames: saved.UserIds.map((id) => `ZZT ${id} [0]`).join(', '),
      Users: USERS.filter((user) => saved?.UserIds.includes(user.UserID)),
      CreatedByName: 'ZZT',
      CreatedAt: '2026-01-01T00:00:00',
      ModifiedAt: null,
    };
  const answer = (request: Request) => {
    const url = request.url();
    if (url.includes('/TogglePosCounterStatus'))
      saved = { ...saved!, IsActive: new URL(url).searchParams.get('isActive') === 'true' };
    else saved = { ...saved, ...request.postDataJSON(), CounterID: FAKE_ID };
    return url.includes('/AssignPosCounterUsers')
      ? { CounterID: FAKE_ID, UserCount: saved!.UserIds.length, Added: 1, Removed: 0 }
      : counter();
  };

  await page
    .context()
    .route(WRITES, (route) =>
      route.fulfill({ json: { success: true, message: '', data: answer(route.request()) } }),
    );
  await page
    .context()
    .route(new RegExp(`/GetPosCounterById\\?id=${FAKE_ID}&`), (route) =>
      route.fulfill({ json: { success: true, message: '', data: counter() } }),
    );
  await page.context().route(/\/GetPosCounterList\?.*search=ZZT/, (route) => {
    const Items = [counter()].filter(Boolean);
    const data = { Items, TotalCount: Items.length, Page: 1, PageSize: 25 };
    return route.fulfill({ json: { success: true, message: '', data } });
  });
}

test('POS Counter on the real server: list, filters, view and a refused create', async ({
  page,
}) => {
  await offerOnlyFakeUsers(page);
  await page.context().route(/\/POS\/(Edit|Toggle|Assign|Bulk)/, (route) => route.abort());
  await signIn(page);

  await test.step('the list is paged by the server', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetPosCounterList?'));
    await page.goto(LIST_URL);
    const response = await list;
    expect(new URL(response.url()).searchParams.get('pageSize')).toBe('25');
    const { success, data } = await response.json();
    expect(success).toBe(true);
    await expect(heading(page, 'POS Counter Setup')).toBeVisible();
    await expect(page.locator('.erp-table')).toContainText(`of ${data.TotalCount}`);
  });

  await test.step('the warehouse filter follows the branch', async () => {
    await expect(filterChip(page, 'Warehouse')).toHaveCount(0);
    const byBranch = page.waitForResponse((r) => /GetPosCounterList\?.*branchIds=\d/.test(r.url()));
    await chooseFilter(page, 'Branch');
    expect((await (await byBranch).json()).success).toBe(true);
    const byWarehouse = page.waitForResponse((r) =>
      /GetPosCounterList\?.*warehouseIds=\d/.test(r.url()),
    );
    await chooseFilter(page, 'Warehouse');
    expect((await (await byWarehouse).json()).success).toBe(true);
  });

  await test.step('view shows the counter and its users', async () => {
    await page.goto(LIST_URL);
    const details = page.waitForResponse((r) => r.url().includes('/GetPosCounterById?'));
    await page.locator('tbody').getByRole('button', { name: 'View' }).first().click();
    const { data } = await (await details).json();
    await expect(heading(page, data.CounterName)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Counter users' })).toBeVisible();
  });

  await test.step('the server accepts every field except a user that does not exist', async () => {
    await page.goto(CREATE_URL);
    await fillCounter(page);
    const create = page.waitForRequest((r) => r.url().includes('/CreatePosCounter'));
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    expect((await create).postDataJSON()).toMatchObject({ UserIds: [FAKE_ID], IsActive: false });
    await expect(toast(page)).toContainText('are inactive or not in this account');
    await expect(page.getByLabel('Counter name')).toHaveValue(NAME);
  });
});

test('POS Counter with faked answers: create, edit, assign users, status and copy', async ({
  page,
}) => {
  await offerOnlyFakeUsers(page);
  await fakeCounterServer(page);
  await signIn(page);
  await page.goto(CREATE_URL);

  await test.step('nothing is sent while a field is missing', async () => {
    await expect(page.getByLabel('Counter code')).toHaveValue(/\d+/);
    await expect(page.getByRole('combobox', { name: 'Warehouse' })).toBeDisabled();
    await expect(page.getByRole('combobox', { name: 'Counter location' })).toBeDisabled();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    for (const label of ['Counter name', 'Branch', 'Warehouse', 'Message'])
      await expect(page.getByText(`${label} is required`, { exact: true })).toBeVisible();
    await expect(page.getByText('Assign at least one user.')).toBeVisible();
  });

  let created: CounterBody;
  await test.step('create and add another; a new branch clears the warehouse', async () => {
    await fillCounter(page);
    await expect(page.getByRole('combobox', { name: 'Counter location' })).toBeEnabled();
    await page.getByRole('combobox', { name: 'Branch' }).click();
    await optionsOf(page).nth(1).click();
    await expect(optionsOf(page)).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Counter location' })).toBeDisabled();
    await chooseFirst(page, 'Warehouse');
    await chooseFirst(page, 'Message');
    const create = page.waitForRequest((r) => r.url().includes('/CreatePosCounter'));
    await page.getByRole('button', { name: 'More options' }).click();
    await page.getByRole('menuitem', { name: 'Create & add another' }).click();
    created = (await create).postDataJSON();
    expect(created).toMatchObject({ CounterName: NAME, IsActive: false, UserIds: [FAKE_ID] });
    await expect(toast(page)).toContainText(`“${NAME}” created`);
    await expect(page.getByLabel('Counter name')).toHaveValue('');
    await expect(page.getByRole('switch', { name: 'Active', exact: true })).toBeChecked();
    await expect(page.getByText('ZZT user one')).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Counter location' })).toBeEnabled();
  });

  await test.step('edit sends the whole record', async () => {
    await findCounter(page);
    await counterRow(page).getByRole('button', { name: 'Edit' }).click();
    await expect(page.getByLabel('Counter code')).toHaveValue('ZZT');
    await expect(page.getByLabel('Counter name')).toHaveValue(NAME);
    await page.getByLabel('Counter name').fill(`${NAME} 2`);
    const edit = page.waitForRequest((r) => r.url().includes('/EditPosCounter'));
    await page.getByRole('button', { name: 'Save changes' }).click();
    expect((await edit).postDataJSON()).toEqual({ ...created, CounterName: `${NAME} 2` });
    await expect(toast(page)).toContainText('saved');
  });

  await test.step('assign keeps the saved user and adds another', async () => {
    await findCounter(page);
    await counterRow(page).getByRole('button', { name: 'Assign users' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('ZZT user one')).toBeVisible();
    await chooseUser(page, 'ZZT user two');
    const assign = page.waitForRequest((r) => r.url().includes('/AssignPosCounterUsers'));
    await dialog.getByRole('button', { name: 'Save' }).click();
    expect((await assign).postDataJSON()).toMatchObject({
      CounterID: FAKE_ID,
      UserIds: [FAKE_ID, FAKE_ID - 1],
    });
    await expect(toast(page)).toContainText('now has 2 users');
    await expect(counterRow(page)).toContainText('2 users');
  });

  await test.step('status', async () => {
    await switchTo(page, 'Activate', 'activated');
    await switchTo(page, 'Deactivate', 'deactivated');
    await expect(counterRow(page)).toContainText('Inactive');
  });

  await test.step('copy keeps the setup but not the name and users', async () => {
    await counterRow(page).getByRole('button', { name: 'View' }).click();
    await expect(page.getByText('ZZT user two')).toBeVisible();
    await page.getByRole('button', { name: 'Copy as new' }).click();
    await expect(heading(page, 'New counter')).toBeVisible();
    await expect(page.getByLabel('Counter name')).toHaveValue('');
    await expect(page.getByRole('combobox', { name: 'Warehouse' })).toBeEnabled();
    await expect(page.getByText('ZZT user one')).toHaveCount(0);
  });
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('Counter on a phone: errors above Create and several users in one sheet', async ({
    page,
  }) => {
    const { sheet, sheets, problems, button, choose, closeSheet } = phoneForm(page);
    await offerOnlyFakeUsers(page);
    await fakeCounterServer(page);
    await signIn(page);
    await page.goto(CREATE_URL);

    await expect(page.getByLabel('Counter code')).toHaveValue(/\d+/);
    await button('Create').click();
    await expect(problems).toContainText('Counter name is required');
    await page.getByLabel('Counter name').fill(NAME);
    await choose('Branch');
    await choose('Warehouse');
    await choose('Message');
    await expect(problems).toContainText('1 field needs attention');

    await page.getByRole('combobox', { name: 'Users' }).click();
    for (const { UserName } of USERS)
      await sheet.getByRole('option').filter({ hasText: UserName }).click();
    await closeSheet();
    await expect(problems).toHaveCount(0);

    const create = page.waitForRequest((r) => r.url().includes('/CreatePosCounter'));
    await button('Create').click();
    expect((await create).postDataJSON()).toMatchObject({
      CounterName: NAME,
      UserIds: [FAKE_ID, FAKE_ID - 1],
    });
    await expect(sheets).toHaveCount(0);
  });
});
