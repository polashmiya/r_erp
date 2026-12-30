import { expect, test, type Page } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const LIST_URL = '/POS/CounterMessageSetup';
const COUNTERS_URL = '**/POS/GetCountersByOutlet?*';

const FAKE_COUNTER = {
  CounterID: 999999999,
  CounterName: 'ZZT counter',
  CounterCode: 'ZZT',
  BranchID: 999999,
  BranchName: 'ZZT branch',
  MessageID: 0,
  isActive: true,
};

interface Counter {
  CounterID: number;
  MessageID: number | null;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);

async function offerOnlyFakeCounter(page: Page) {
  let real: Counter[] = [];
  await page.context().route(COUNTERS_URL, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    real = body.data;
    await route.fulfill({ response, json: { ...body, data: [FAKE_COUNTER] } });
  });
  return () => real.map(({ CounterID, MessageID }) => `${CounterID}:${MessageID}`).sort();
}

test('Counter Message on the real server: list, create, duplicate, edit, status and delete', async ({
  page,
}) => {
  test.slow();
  const text = `ZZT smoke ${testCode()}`;
  const row = page.locator('tr', { hasText: text });
  const toast = page.locator('.ant-message');
  const body = page.getByLabel('Message body');
  const assignments = await offerOnlyFakeCounter(page);
  const chooseFakeCounter = async () => {
    await page.getByRole('combobox', { name: 'Selected counters' }).click();
    await page.getByRole('tree').getByText('ZZT counter · ZZT').click();
    await page.keyboard.press('Escape');
  };

  await signIn(page);

  await test.step('the total beside the rows reaches the pager', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetCounterMessageList?'));
    const counters = page.waitForResponse(COUNTERS_URL);
    await page.goto(LIST_URL);
    await counters;
    const { success, totalCount } = await (await list).json();
    expect(success).toBe(true);
    await expect(page.getByRole('heading', { name: 'Counter Message Setup' })).toBeVisible();
    await expect(page.locator('.erp-table')).toContainText(`of ${totalCount}`);
  });

  const before = assignments();
  expect(before.length).toBeGreaterThan(0);

  await test.step('a message needs a text and a counter', async () => {
    await page.getByRole('button', { name: 'New message' }).first().click();
    await expect(page).toHaveURL(/\/POS\/CounterMessageCreate$/);
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Message body is required')).toBeVisible();
    await expect(page.getByText('Choose at least one counter')).toBeVisible();
  });

  await test.step('create on a counter that does not exist, so no real counter changes', async () => {
    await body.fill(text);
    await chooseFakeCounter();
    const create = page.waitForRequest((r) => r.url().includes('/CreateCounterMessage'));
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    expect((await create).postDataJSON()).toMatchObject({
      IsAllCounters: false,
      SelectedCounterIds: [FAKE_COUNTER.CounterID],
    });
    await expect(toast).toContainText('created');
    await searchList(page, 'Search messages', text);
    await expect(row).toContainText('Not mapped');
  });

  await test.step('a duplicate text shows the server message as sent', async () => {
    await page.getByRole('button', { name: 'New message' }).click();
    await body.fill(text);
    await chooseFakeCounter();
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(toast).toContainText('A message with this text already exists.');
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByRole('button', { name: 'Discard' }).click();
  });

  await test.step('edit', async () => {
    await searchList(page, 'Search messages', text);
    await expect(page).toHaveURL(/[?&]q=/);
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(page).toHaveURL(/\/POS\/CounterMessageEdit\?id=\d+$/);
    await expect(body).toHaveValue(text);
    await body.fill(`${text} edited`);
    await chooseFakeCounter();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(row).toContainText(`${text} edited`);
  });

  await test.step('deactivate', async () => {
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(toast).toContainText('deactivated');
    await expect(row).toContainText('Inactive');
  });

  await test.step('delete after confirming', async () => {
    await row.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast).toContainText('deleted');
    await expect(row).toHaveCount(0);
  });

  await test.step('every real counter still has its own message', async () => {
    const counters = page.waitForResponse(COUNTERS_URL);
    await page.reload();
    await counters;
    expect(assignments()).toEqual(expect.arrayContaining(before));
  });
});
