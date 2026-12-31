import { expect as baseExpect, test, type Page } from '@playwright/test';
import { chooseFilter, filterChip } from '../support/list';
import { fieldError } from '../support/form';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const LIST_URL = '/Procurement/PurchaseReceive';
const CREATE_URL = '/Procurement/PurchaseReceiveCreate';
const FINAL = /\/Purchase\/(SavePurchaseReceive|ReceivePurchaseReceiveDraft)$/;
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, level: 1 });
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const lines = (page: Page) => page.locator('.erp-lines tbody tr');

async function chooseFirst(page: Page, label: string) {
  await page.getByRole('combobox', { name: label }).click();
  await expect(optionsOf(page).first()).toBeVisible();
  await page.getByRole('combobox', { name: label }).press('Enter');
  await expect(optionsOf(page)).toHaveCount(0);
}

async function addItem(page: Page, search: string) {
  await page.getByRole('combobox', { name: search }).click();
  await expect(optionsOf(page).first()).toBeVisible();
  const name = await optionsOf(page).locator('.erp-option__row').first().innerText();
  await optionsOf(page).first().click();
  return name;
}

async function fillHeader(page: Page, challan: string) {
  await expect(heading(page, 'New purchase receive')).toBeVisible();
  await chooseFirst(page, 'Supplier');
  await chooseFirst(page, 'Branch');
  await chooseFirst(page, 'Warehouse');
  await page.getByLabel('Challan no.').fill(challan);
}

test('Purchase Receive on the real server: list, view, print and a draft', async ({ page }) => {
  const challan = testCode();
  await page.context().route(FINAL, (route) => route.abort());
  await page.addInitScript(() => {
    window.print = () => {
      sessionStorage.setItem('printed', document.querySelector('.erp-print')?.textContent ?? '');
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);

  await test.step('the list shows the last month, its totals and the filters', async () => {
    const first = page.waitForResponse((r) => r.url().includes('/GetPurchaseReceiveList?'));
    await page.goto(LIST_URL);
    const params = new URL((await first).url()).searchParams;
    expect(params.get('fromDate')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(params.get('pageSize')).toBe('25');

    const all = page.waitForResponse((r) => r.url().includes('/GetPurchaseReceiveList?'));
    await page.goto(`${LIST_URL}?fromDate=2026-01-01&status=Received`);
    const { data } = await (await all).json();
    await expect(page.locator('.erp-table')).toContainText(`of ${data.TotalCount}`);
    await expect(rows(page)).toHaveCount(data.Items.length);
    await expect(page.locator('tfoot')).toContainText('Total');
    await expect(page.locator('tbody').getByRole('button', { name: 'Edit' })).toHaveCount(0);

    const byBranch = page.waitForResponse((r) => /List\?.*branchId=\d/.test(r.url()));
    await chooseFilter(page, 'Branch');
    expect((await (await byBranch).json()).success).toBe(true);
    await expect(filterChip(page, 'Warehouse')).toBeVisible();
  });

  await test.step('a received purchase can be viewed and printed but not edited', async () => {
    await page.goto(`${LIST_URL}?fromDate=2026-01-01&status=Received`);
    const details = page.waitForResponse((r) => r.url().includes('/GetPurchaseReceiveById?'));
    await rows(page).first().getByRole('button', { name: 'View' }).click();
    const { Header } = (await (await details).json()).data;
    await expect(heading(page, Header.PurchaseReceiveCode)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Receive', exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Print' }).click();
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('printed')))
      .toMatch(/Purchase Receive GRN.*Taka/);
    await expect(page.locator('.erp-print')).toHaveCount(0);

    await page.goto(`/Procurement/PurchaseReceiveEdit?id=${Header.PurchaseReceiveId}`);
    await expect(page).toHaveURL(/PurchaseReceiveView\?id=/);
  });

  let code = '';
  await test.step('a draft needs a supplier and an item', async () => {
    await page.goto(CREATE_URL);
    await expect(page.getByRole('combobox', { name: 'Search items' })).toBeDisabled();
    await page.getByRole('button', { name: 'Save as draft' }).click();
    const problems = page.locator('.erp-fbar').getByRole('alert');
    await expect(problems).toContainText('Supplier is required');
    await expect(problems).toContainText('Add at least one item');
    await expect(problems).not.toContainText('Challan no. is required');
  });

  await test.step('save a draft with a discount, VAT and a free item', async () => {
    await fillHeader(page, challan);
    const item = await addItem(page, 'Search items');
    await expect(page.getByLabel(`Qty: ${item}`, { exact: true })).toBeFocused();
    await page.keyboard.type('4');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('combobox', { name: 'Search items' })).toBeFocused();
    await page.getByLabel(`Unit cost: ${item}`, { exact: true }).fill('100');
    await page.getByLabel(`Discount: ${item}`, { exact: true }).fill('10');

    await page.getByRole('combobox', { name: 'VAT mode' }).click();
    await optionsOf(page).filter({ hasText: 'VAT added' }).click();
    await page.getByLabel(`VAT: ${item}`, { exact: true }).fill('5');
    await expect(page.locator('.erp-fbar .is-strong')).toContainText('378.00');

    await page.getByRole('button', { name: `Free items: ${item}` }).click();
    const free = await addItem(page, 'Search free items');
    await page.getByLabel(`Free qty: ${free}`, { exact: true }).fill('2');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(lines(page).first()).toContainText(`+2 free ${free}`);

    const saved = page.waitForResponse((r) => r.url().endsWith('/SavePurchaseReceiveDraft'));
    await page.keyboard.press('Control+s');
    const answer = await (await saved).json();
    expect(answer).toMatchObject({ success: true, data: { Status: 'Draft' } });
    code = answer.data.PurchaseReceiveCode;
    await expect(toast(page)).toContainText(`Draft ${code} saved`);
    await expect(heading(page, code)).toBeVisible();
    await expect(page.locator('.erp-totals')).toContainText('378.00');
  });

  await test.step('change the draft', async () => {
    await page.getByRole('button', { name: 'Edit' }).click();
    await expect(heading(page, `Edit ${code}`)).toBeVisible();
    await expect(lines(page)).toHaveCount(1);
    await page.getByRole('button', { name: 'Set discount, VAT or other cost' }).click();
    await page.getByLabel('Value').fill('0');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.locator('.erp-fbar .is-strong')).toContainText('420.00');
    await page.getByRole('button', { name: 'Save as draft' }).click();
    await expect(heading(page, code)).toBeVisible();
    await expect(page.locator('.erp-totals')).toContainText('420.00');
  });

  await test.step('find and delete the draft', async () => {
    await page.goto(`${LIST_URL}?q=${challan}`);
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText('Draft');
    await rows(page).first().getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(toast(page)).toContainText(`“${code}” deleted`);
    await expect(rows(page)).toHaveCount(0);
  });
});

test('Purchase Receive with faked answers: receive from the form and from the list', async ({
  page,
}) => {
  const data = {
    PurchaseReceiveId: FAKE_ID,
    PurchaseReceiveCode: 'GRN-ZZT',
    Status: 'Received',
  };
  await page
    .context()
    .route(FINAL, (route) => route.fulfill({ json: { success: true, message: '', data } }));
  await page.context().route(/\/Purchase\/SavePurchaseReceiveDraft$/, (route) => route.abort());
  await signIn(page);

  await test.step('receiving needs a challan, a payment type and a cost', async () => {
    await page.goto(CREATE_URL);
    await fillHeader(page, '');
    const item = await addItem(page, 'Search items');
    const cost = page.getByLabel(`Unit cost: ${item}`, { exact: true });
    await cost.fill('0');
    await page.keyboard.press('Control+Enter');
    await expect(page.getByRole('alert').filter({ hasText: 'Fix this first' })).toContainText(
      'Challan no. is required',
    );

    await page.getByLabel('Challan no.').fill('ZZT');
    await page.getByRole('combobox', { name: 'Payment type' }).click();
    await optionsOf(page).filter({ hasText: /cash/i }).first().click();
    await page.getByRole('button', { name: 'Receive', exact: true }).click();
    await expect(fieldError(page, 'Unit cost must be more than 0')).toBeVisible();
    await cost.fill('50');
  });

  await test.step('a barcode and Enter adds an item, the second scan raises its qty', async () => {
    const search = page.getByRole('combobox', { name: 'Search items' });
    await search.click();
    await expect(optionsOf(page).nth(1)).toBeVisible();
    const text = await optionsOf(page).nth(1).locator('.erp-cell-sub').innerText();
    const itemCode = text.split(' · ')[0]!;
    await search.pressSequentially(itemCode);
    await search.press('Enter');
    await expect(lines(page)).toHaveCount(2);
    await expect(lines(page).first()).toContainText(itemCode);
    await search.click();
    await search.pressSequentially(itemCode);
    await search.press('Enter');
    await expect(toast(page)).toContainText('Qty is now 2');
    await expect(lines(page)).toHaveCount(2);
    await lines(page)
      .first()
      .getByRole('button', { name: /^Remove/ })
      .click();
    await expect(lines(page)).toHaveCount(1);
  });

  await test.step('receive asks first, then sends the whole purchase', async () => {
    await page.keyboard.press('Control+Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('cannot be edited or deleted');
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);

    await page.getByRole('button', { name: 'Receive', exact: true }).click();
    const sent = page.waitForRequest((r) => FINAL.test(r.url()));
    await dialog.getByRole('button', { name: 'Receive' }).click();
    expect((await sent).postDataJSON()).toMatchObject({
      PurchaseReceiveId: 0,
      ChallanNo: 'ZZT',
      VatMode: 0,
      Items: [{ Qty: 1, CostPrice: 50, VatType: null, FreeItems: [] }],
    });
    await expect(toast(page)).toContainText('GRN-ZZT received');
    await expect(page).toHaveURL(new RegExp(`PurchaseReceiveView\\?id=${FAKE_ID}`));
  });

  await test.step('receive a draft from the list', async () => {
    await page.context().route(/\/GetPurchaseReceiveList\?/, async (route) => {
      const answer = await (await route.fetch()).json();
      const [row] = answer.data.Items;
      const draft = {
        ...row,
        PurchaseReceiveId: FAKE_ID,
        PurchaseReceiveCode: 'DRF-ZZT',
        Status: 'Draft',
      };
      return route.fulfill({
        json: { ...answer, data: { ...answer.data, Items: [draft], TotalCount: 1 } },
      });
    });
    await page.goto(`${LIST_URL}?fromDate=2026-01-01`);
    await rows(page).first().getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Receive' }).click();
    const sent = page.waitForRequest((r) => FINAL.test(r.url()));
    await page.getByRole('dialog').getByRole('button', { name: 'Receive' }).click();
    expect((await sent).postDataJSON()).toEqual({
      AccountId: expect.any(Number),
      BusinessUnitId: expect.any(Number),
      PurchaseReceiveId: FAKE_ID,
    });
    await expect(toast(page)).toContainText('GRN-ZZT received');
  });
});
