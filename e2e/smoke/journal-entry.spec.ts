import { expect as baseExpect, test, type Page } from '@playwright/test';
import { PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const POSTED_URL = '/Accounts/JournalEntry';
const PENDING_URL = '/Accounts/JournalEntryPending';
const CREATE_URL = '/Accounts/JournalEntryCreate';
const FROM = '?fromDate=2026-10-01';
const VOUCHER_WRITES =
  /\/Accounts\/((Create|Edit)(AccountingForCashBank|VoucherAdjustment)|CreateVoucherTemplateAndPost|ChangePostedVoucherDate|DeletePostedVoucher)(\?|$)/;
const TEMPLATE_WRITES = /\/Accounts\/(Create|Update|Delete)VoucherTemplate(\?|$)/;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

interface Row {
  Code: string;
  Status?: string;
  JournalVoucherHeaderId: number;
  Amount: number;
}

const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const optionsOf = (page: Page) =>
  page.locator('.ant-select-dropdown:visible .ant-select-item-option');
const toast = (page: Page) => page.locator('.ant-message');
const dialog = (page: Page) => page.getByRole('dialog');
const linesError = (page: Page) =>
  page.locator('.erp-lines__field .ant-form-item-explain-error:not([class*="-leave"])');
const answerOf = (page: Page, url: RegExp) =>
  page.waitForResponse((r) => url.test(r.url())).then((r) => r.json());
const sent = (page: Page, url: string) =>
  page.waitForRequest((r) => r.url().includes(url)).then((r) => r.postDataJSON());

async function choose(page: Page, label: string, text: string, typed = true) {
  const field = page.getByRole('combobox', { name: label, exact: true });
  await field.click();
  if (typed) await field.fill(text);
  await optionsOf(page).filter({ hasText: text }).first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

const chooseType = (page: Page, name: string) => choose(page, 'Voucher type', name, false);
const amount = (page: Page, label: string) => page.getByLabel(label, { exact: true });
const saveMenu = async (page: Page, name: string) => {
  await page.locator('.ant-space-compact button, .ant-btn-group button').last().click();
  await page.getByRole('menuitem', { name }).click();
};

test('Journal Entry on the real server: lists, view, print, edit form and a template', async ({
  page,
}) => {
  let templateId = 0;
  await page.context().route(VOUCHER_WRITES, (route) => route.abort());
  await page
    .context()
    .route(/\/(Update|Delete)VoucherTemplate$/, (route) =>
      route.request().postDataJSON().TemplateId === templateId ? route.fallback() : route.abort(),
    );
  await page.addInitScript(() => {
    window.print = () => {
      sessionStorage.setItem('printed', document.querySelector('.erp-print')?.textContent ?? '');
      window.dispatchEvent(new Event('afterprint'));
    };
  });
  await signIn(page);

  await test.step('posted vouchers with their view, print and export', async () => {
    const list = answerOf(page, /GetBusinessTransactionLandingPagination/);
    await page.goto(POSTED_URL + FROM);
    const { Items } = (await list).data as { Items: Row[] };
    await expect(rows(page)).toHaveCount(Items.length);
    await expect(rows(page).first()).toContainText(Items[0]!.Code);

    await rows(page).first().getByRole('button', { name: 'View' }).click();
    await expect(dialog(page)).toContainText('Approved');
    await expect(dialog(page).locator('tfoot')).toContainText('Total');
    await dialog(page).getByRole('button', { name: 'Print' }).click();
    const printed = () => page.evaluate(() => sessionStorage.getItem('printed'));
    await expect.poll(printed).toMatch(new RegExp(`${Items[0]!.Code}.*In words`));
    await dialog(page).getByRole('button', { name: 'Close' }).last().click();
    await expect(dialog(page)).toHaveCount(0);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    expect((await download).suggestedFilename()).toMatch(/^AccountingJournal_2026-10-01/);
  });

  await test.step('pending vouchers and the edit form of one', async () => {
    const list = answerOf(page, /PendingJournalVoucherLandingPasignation/);
    await page.locator('.ant-segmented-item', { hasText: 'Pending' }).click();
    await expect(page).toHaveURL(new RegExp(PENDING_URL));
    await list;
    const all = answerOf(page, /PendingJournalVoucherLandingPasignation.*fromDate=2026-10-01/);
    await page.goto(PENDING_URL + FROM);
    const row = ((await all).data.Items as Row[]).find((item) => item.Status === 'Pending')!;
    await page.goto(`/Accounts/JournalEntryEdit?id=${row.JournalVoucherHeaderId}`);
    await expect(page.getByRole('heading', { name: `Edit ${row.Code}` })).toBeVisible();
    await expect(page.getByLabel('Voucher type')).toBeDisabled();
    await expect(page.locator('.erp-fbar')).toContainText(
      row.Amount.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
    );
    await page.goto('/Accounts/JournalEntryEdit?id=999999999');
    await expect(page.getByText('Voucher not found')).toBeVisible();
  });

  await test.step('a template is made, used, renamed and deleted', async () => {
    const name = `ZZT${Date.now().toString(36).toUpperCase()}`;
    await page.goto(CREATE_URL);
    await choose(page, 'Search accounts', 'House Rent');
    await amount(page, 'Debit: House Rent').fill('1250.5');
    await choose(page, 'Search accounts', 'Cash in hand');
    await expect(amount(page, 'Credit: Cash in hand')).toHaveValue('1250.50');
    await page.getByLabel('Narration').fill('ZZT rent');
    await page.getByRole('button', { name: 'Save as template' }).click();
    await dialog(page).getByLabel('Template name').fill(name);
    const created = answerOf(page, /CreateVoucherTemplate$/);
    await dialog(page).getByRole('button', { name: 'Save' }).click();
    templateId = (await created).data.TemplateId;
    await expect(toast(page)).toContainText(`“${name}” created`);

    await page.reload();
    await choose(page, 'Template', name);
    await expect(page.getByLabel('Narration')).toHaveValue('ZZT rent');
    await expect(amount(page, 'Debit: House Rent')).toHaveValue('1250.50');
    await expect(amount(page, 'Credit: Cash in hand')).toHaveValue('1250.50');

    await page.getByRole('button', { name: 'Update template' }).click();
    await expect(dialog(page).getByLabel('Template name')).toHaveValue(name);
    await dialog(page).getByLabel('Template name').fill(`${name} B`);
    await dialog(page).getByRole('button', { name: 'Save' }).click();
    await expect(toast(page)).toContainText(`“${name} B” saved`);

    await page.getByRole('button', { name: 'Delete template' }).click();
    await expect(dialog(page)).toContainText(`${name} B`);
    await dialog(page).getByRole('button', { name: 'Delete template' }).click();
    await expect(toast(page)).toContainText(`${name} B deleted`);
    await expect(page.locator('.erp-subtable')).toHaveCount(0);
    await page.getByRole('combobox', { name: 'Template', exact: true }).click();
    await expect(optionsOf(page).filter({ hasText: name })).toHaveCount(0);
  });
});

test('Journal Entry with faked writes: rules, every kind of save, date change and delete', async ({
  page,
}) => {
  const voucher = { Code: 'ZZT-1', JournalVoucherHeaderId: 999 };
  await page.context().route(TEMPLATE_WRITES, (route) => route.abort());
  await page.context().route(VOUCHER_WRITES, (route) =>
    route.fulfill({
      json: {
        success: true,
        message: '',
        data: route.request().url().includes('Template') ? { Voucher: voucher } : voucher,
      },
    }),
  );
  await signIn(page);
  await page.goto(CREATE_URL);

  await test.step('a journal needs a customer and equal sides within the control amount', async () => {
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(linesError(page)).toHaveText('Add at least one account');
    await choose(page, 'Branch', 'Mohammadpur Branch');
    await page.getByLabel('Narration').fill('ZZT journal');
    await choose(page, 'Search accounts', 'Accounts receivable');
    await amount(page, 'Debit: Accounts receivable').fill('500');
    await expect(linesError(page)).toContainText('select a customer');
    await page.getByRole('combobox', { name: 'Customer: Accounts receivable' }).click();
    await optionsOf(page).first().click();
    await expect(linesError(page)).toContainText('The difference is ৳ 500.00');
    await choose(page, 'Search accounts', 'Cash in hand');
    await expect(linesError(page)).toHaveCount(0);
    await page.getByLabel('Control amount').fill('499');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(linesError(page)).toContainText('more than the control amount');
    await page.getByLabel('Control amount').fill('500');
  });

  await test.step('save and start another keeps the branch and empties the rest', async () => {
    const body = sent(page, 'CreateVoucherAdjustment');
    await saveMenu(page, 'Save and start another');
    expect(await body).toMatchObject({
      VoucherTypeId: 5,
      ManualNarration: 'ZZT journal',
      Rows: [
        { ChartOfAccId: 3, PartnerTypeCode: 'Customer', IsDebit: true, Amount: 500 },
        { ChartOfAccId: 1, PartnerId: null, IsDebit: false, Amount: 500 },
      ],
    });
    await expect(toast(page)).toContainText('ZZT-1 saved. It waits for approval.');
    await expect(page.getByLabel('Narration')).toHaveValue('');
    await expect(page.locator('.erp-subtable')).toHaveCount(0);
    await expect(page.locator('.ant-select', { hasText: 'Mohammadpur Branch' })).toBeVisible();
  });

  await test.step('a bank payment is saved together with a template', async () => {
    await chooseType(page, 'Bank payment');
    await expect(page.getByRole('combobox', { name: 'Search accounts' })).toBeDisabled();
    await choose(page, 'Bank account', 'PUBALI');
    await expect(page.getByText(/^Balance/).first()).toBeVisible();
    await page.getByLabel('Instrument / cheque no.').fill('ZZT-9');
    await choose(page, 'Search accounts', 'House Rent');
    await amount(page, 'Amount: House Rent').fill('100');
    await saveMenu(page, 'Save and keep as template');
    await dialog(page).getByLabel('Template name').fill('ZZT rent');
    const body = sent(page, 'CreateVoucherTemplateAndPost');
    await dialog(page).getByRole('button', { name: 'Save' }).click();
    const request = await body;
    expect(request).toMatchObject({
      TemplateName: 'ZZT rent',
      VoucherTypeId: 4,
      CashAccountId: null,
      InstrumentType: 'Cheque',
      InstrumentNo: 'ZZT-9',
      Rows: [{ Amount: 100 }],
    });
    expect(request.BankAccountId).toBeGreaterThan(0);
    expect(request.Rows[0]).not.toHaveProperty('IsDebit');
    await expect(page).toHaveURL(new RegExp(PENDING_URL));
  });

  await test.step('a pending voucher is edited', async () => {
    await page.goto(PENDING_URL + FROM);
    await rows(page).getByRole('button', { name: 'Edit', exact: true }).first().click();
    await page.getByLabel('Remarks', { exact: true }).fill('ZZT remarks');
    const body = page.waitForRequest(/\/Edit(AccountingForCashBank|VoucherAdjustment)/);
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    const request = (await body).postDataJSON();
    expect(request).toMatchObject({ Remarks: 'ZZT remarks' });
    expect(request.JournalVoucherHeaderId).toBeGreaterThan(0);
    expect(request.Rows.length).toBeGreaterThan(0);
    await expect(toast(page)).toContainText('ZZT-1 saved');
  });

  await test.step('a posted voucher gets another date and is deleted with a reason', async () => {
    await page.goto(`${POSTED_URL}${FROM}&transactionTypeId=1`);
    await rows(page).first().getByRole('button', { name: 'View' }).click();
    await page.getByRole('button', { name: 'Change date' }).click();
    const changing = dialog(page).filter({ hasText: 'Change the date of' });
    await changing.getByLabel('New date').fill('1 Dec 2026');
    await page.keyboard.press('Enter');
    await changing.getByLabel('Reason').fill('ZZT reason');
    const moved = sent(page, 'ChangePostedVoucherDate');
    await changing.getByRole('button', { name: 'Change date' }).click();
    expect(await moved).toMatchObject({ NewTransactionDate: '2026-12-01', Remarks: 'ZZT reason' });
    await expect(changing).toHaveCount(0);

    await page.getByRole('button', { name: 'Delete voucher' }).click();
    const removing = dialog(page).filter({ hasText: 'It is taken out of the ledger' });
    await removing.getByRole('button', { name: 'Delete voucher' }).click();
    await expect(removing.getByText('Reason is required')).toBeVisible();
    await removing.getByLabel('Reason').fill('ZZT reason');
    const deleted = sent(page, 'DeletePostedVoucher');
    await removing.getByRole('button', { name: 'Delete voucher' }).click();
    expect((await deleted).SubLedgerHeaderId).toBeGreaterThan(0);
    await expect(toast(page)).toContainText('deleted');
    await expect(dialog(page)).toHaveCount(0);
  });
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('Journal Entry on a phone: accounts are added in a sheet', async ({ page }) => {
    const { sheet, tab, problems, rows: accounts, button, choose, closeSheet } = phoneForm(page);
    await page.context().route(VOUCHER_WRITES, (route) =>
      route.fulfill({
        json: { success: true, message: '', data: { Code: 'ZZT-1', JournalVoucherHeaderId: 9 } },
      }),
    );
    await signIn(page);
    await page.goto(CREATE_URL);
    await button('Save').click();
    await expect(problems).toContainText('1. Branch is required');
    await choose('Branch');
    await page.getByLabel('Narration').fill('ZZT journal');
    await expect(problems).toContainText('1. Add at least one account');

    const add = async (account: string) => {
      await choose('Account', account, account);
      await expect(sheet.getByRole('combobox', { name: 'Account' }).last()).toBeVisible();
    };
    await tab(/^Accounts/).click();
    await page.getByRole('button', { name: 'Add account' }).click();
    await expect(sheet.getByText('Partner')).toHaveCount(0);
    await add('Accounts receivable');
    await choose('Customer: Accounts receivable');
    await sheet.getByLabel('Debit: Accounts receivable').fill('500');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(sheet.getByRole('status')).toContainText('Accounts receivable added');
    await add('Cash in hand');
    await expect(sheet.getByLabel('Credit: Cash in hand')).toHaveValue('500.00');
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await closeSheet();
    await expect(accounts).toHaveCount(2);
    await expect(problems).toHaveCount(0);

    const body = sent(page, 'CreateVoucherAdjustment');
    await button('Save').click();
    expect(await body).toMatchObject({
      Rows: [
        { ChartOfAccId: 3, IsDebit: true, Amount: 500 },
        { ChartOfAccId: 1, IsDebit: false, Amount: 500 },
      ],
    });
  });
});
