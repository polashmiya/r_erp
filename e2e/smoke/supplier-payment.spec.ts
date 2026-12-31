import { expect as baseExpect, test, type Page } from '@playwright/test';
import { fieldError } from '../support/form';
import { PHONE, phoneForm } from '../support/phone';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const DUE_URL = '/Accounts/SupplierPayment';
const PAID_URL = '/Accounts/SupplierPaymentPaid';
const INVOICE_URL = '/Accounts/SupplierDueInvoices';
const BY_GRN_URL = '/Accounts/PaymentByGRNCreate';
const WRITES =
  /\/Accounts\/(CreatePurchasePaymentWithoutBill|CreatePaymentByGRN|InactivePayment)(\?|$)/;
const FAKE_ID = 999999999;

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();

const toast = (page: Page) => page.locator('.ant-message');
const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 1 });
const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
const lines = (page: Page) => page.locator('.erp-lines tbody tr');
const dialog = (page: Page) => page.getByRole('dialog');
const optionsOf = (page: Page) => page.locator('.ant-select-item-option:visible');
const amountOf = (page: Page, column: string, code: string) =>
  page.getByLabel(`${column}: ${code}`, { exact: true });
const paidOut = (page: Page) => page.locator('.erp-fbar .is-strong');
const save = (page: Page) => page.getByRole('button', { name: 'Save payment' }).click();
const mode = (page: Page, name: string) =>
  page.locator('.ant-segmented-item').filter({ hasText: name }).click();

async function choose(page: Page, label: string, option?: string) {
  await page.getByRole('combobox', { name: label }).click();
  const wanted = option ? optionsOf(page).filter({ hasText: option }) : optionsOf(page);
  await wanted.first().click();
  await expect(optionsOf(page)).toHaveCount(0);
}

const fake = (page: Page, url: RegExp, json: unknown) =>
  page.context().route(url, (route) => route.fulfill({ json }));

const grn = {
  purchaseOrderCode: null,
  purchaseReceiveId: 7,
  purchaseReceiveCode: 'GRN-ZZT-7',
  challanNO: 'ZZT-1',
  receiveDate: '2026-01-02T00:00:00',
  netAmount: 1000,
  returnAmount: 100,
  paidAmount: 200,
  pendingAmount: 700,
  supplierId: FAKE_ID,
  supplierName: 'ZZT supplier',
  mobile: null,
  address: null,
  vatAmount: 0,
};
const secondGrn = {
  ...grn,
  purchaseReceiveId: 8,
  purchaseReceiveCode: 'GRN-ZZT-8',
  pendingAmount: 300,
};

const payment = {
  sl: 1,
  duePaymentId: FAKE_ID,
  receiveDate: '2026-01-03T00:00:00',
  voucherNo: 'CP-ZZT',
  invoiceNo: 'GRN-ZZT-7',
  supplierName: 'ZZT supplier',
  partnerMobile: null,
  paidAmount: 500,
  isBank: false,
  instrumentNo: null,
  moneyReceiptNo: null,
  remarks: null,
  userName: 'ZZT user',
  subledgerId: FAKE_ID,
};

async function fakeForm(page: Page) {
  const calls: { url: string; body: Record<string, never> }[] = [];
  const answer = { status: 200, message: 'ok' };
  await page.context().route(WRITES, (route) => {
    calls.push({ url: route.request().url(), body: route.request().postDataJSON() });
    return route.fulfill({ status: answer.status, json: { message: answer.message } });
  });
  await fake(page, /\/PurchasePaymentDetailsSupplierWise\?/, {
    header: { totalAmount: 2000, returnAmount: 200, paidAmount: 800, pendingAmount: 1000 },
    row: [grn, secondGrn],
  });
  await fake(page, /\/PurchasePaymentByGRNDDL\?/, [grn, secondGrn]);
  await fake(page, /\/GetSupplierLedgerBalance\?/, { ledgerBalance: -600 });
  await fake(page, /\/GetChartOfAccByCashInHand\?/, [{ value: 50, label: 'ZZT cash', code: '1' }]);
  await fake(page, /\/BankAccountDDL\?/, [
    { value: 6, label: '0001', chartOfAccId: 60, labelWithName: 'ZZT bank 0001' },
  ]);
  await fake(page, /\/GetChartOfAccExcelCashBankDDL\?/, [
    { value: 70, label: 'ZZT adjustment', code: '2' },
  ]);
  await fake(page, /\/CashInHandBalance\?/, { value: 1500 });
  return { calls, answer };
}

test('Supplier Payment on the real server: the lists, a voucher and the PDF', async ({ page }) => {
  await page.context().route(WRITES, (route) => route.abort());
  await signIn(page);
  const answerOf = async (path: string, url: string) => {
    const answer = page.waitForResponse((r) => r.url().includes(path));
    await page.goto(url);
    return (await answer).json();
  };

  await test.step('due suppliers', async () => {
    const { data, totalCount } = await answerOf('/GetSupplierPendingListForPayment?', DUE_URL);
    await expect(rows(page)).toHaveCount(data.length);
    await expect(page.locator('.erp-table')).toContainText(`of ${totalCount}`);
    await expect(rows(page).first()).toContainText(data[0].supplierName);
    await expect(page.locator('tfoot')).toContainText('Page total');
  });

  await test.step('due invoices', async () => {
    const { data } = await answerOf('/GetDueInvoicePurchase?', INVOICE_URL);
    await expect(rows(page)).toHaveCount(data.length);
    await expect(rows(page).first()).toContainText(data[0].invoiceNo);
  });

  await test.step('a payment opens its voucher and downloads its PDF', async () => {
    const { data } = await answerOf('/GetPaidBillAmount?', PAID_URL);
    await expect(rows(page)).toHaveCount(data.length);
    await rows(page).first().getByRole('button', { name: 'View voucher' }).click();
    await expect(dialog(page)).toContainText(data[0].voucherNo);
    await expect(dialog(page).locator('tfoot')).toContainText('Total');
    await dialog(page).getByRole('button', { name: 'Close' }).last().click();
    await expect(dialog(page)).toHaveCount(0);

    const download = page.waitForEvent('download');
    await rows(page).first().getByRole('button', { name: 'Download PDF' }).click();
    expect((await download).suggestedFilename()).toBe(`${data[0].voucherNo}.pdf`);
  });
});

test('Supplier Payment with faked answers: pay a supplier', async ({ page }) => {
  const { calls, answer } = await fakeForm(page);
  await signIn(page);
  await page.goto(`/Accounts/SupplierPaymentCreate?supplierId=${FAKE_ID}`);
  await expect(heading(page, 'Pay ZZT supplier')).toBeVisible();
  await expect(lines(page)).toHaveCount(2);

  await test.step('nothing is sent while something is wrong', async () => {
    await save(page);
    await expect(fieldError(page, 'Enter an amount on at least one GRN')).toBeVisible();
    await expect(fieldError(page, 'Branch is required')).toBeVisible();
    await choose(page, 'Branch');
    await expect(page.getByText('Balance ৳ 1,500.00')).toBeVisible();

    await expect(amountOf(page, 'VDS', 'GRN-ZZT-7')).toBeDisabled();
    await amountOf(page, 'Payment', 'GRN-ZZT-7').fill('800');
    await expect(lines(page).first()).toContainText('Only 700.00 is due');
    await page.getByLabel('Advance', { exact: true }).fill('50');
    await save(page);
    await expect(fieldError(page, 'GRN-ZZT-7: only ৳ 700.00 is due')).toBeVisible();
    await expect(fieldError(page, 'Pay every GRN in full before giving an advance')).toBeVisible();
    expect(calls).toHaveLength(0);
  });

  await test.step('an amount is spread over the GRNs and the rest is an advance', async () => {
    await page.getByLabel('Amount to pay').fill('1600');
    await page.getByRole('button', { name: 'Spread, oldest first' }).click();
    await expect(amountOf(page, 'Payment', 'GRN-ZZT-8')).toHaveValue('300.00');
    await expect(paidOut(page)).toContainText('1,600.00');
    await save(page);
    await expect(fieldError(page, 'Only ৳ 1,500.00 is available')).toBeVisible();
    expect(calls).toHaveLength(0);

    await page.getByLabel('Amount to pay').fill('1200');
    await page.getByRole('button', { name: 'Spread, oldest first' }).click();
    await expect(paidOut(page)).toContainText('1,200.00');
  });

  await test.step('a refused payment stays on the form', async () => {
    answer.status = 400;
    answer.message = 'ZZT refused';
    await save(page);
    await expect(toast(page)).toContainText('ZZT refused');
    await expect(heading(page, 'Pay ZZT supplier')).toBeVisible();
    expect(calls).toHaveLength(1);
    answer.status = 200;
  });

  await test.step('the payment is sent with its advance', async () => {
    await save(page);
    await expect(toast(page)).toContainText('Payment saved');
    await expect(page).toHaveURL(PAID_URL);
    expect(calls[1]?.url).toMatch(/CreatePurchasePaymentWithoutBill$/);
    expect(calls[1]?.body).toMatchObject({
      header: {
        supplierId: FAKE_ID,
        supplierName: 'ZZT supplier',
        isBank: false,
        chartofAccId: 50,
        advanceAmount: 200,
        isClearInvoice: false,
      },
      row: [
        { purchaseReceiveId: 7, paidAmount: 700 },
        { purchaseReceiveId: 8, paidAmount: 300 },
      ],
    });
  });

  await test.step('dues can be cleared up to what the ledger no longer holds', async () => {
    await page.goto(`/Accounts/SupplierPaymentCreate?supplierId=${FAKE_ID}`);
    await choose(page, 'Branch');
    await mode(page, 'Clear');
    await expect(page.getByLabel('Advance', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: /^Payment: GRN-ZZT-7: / }).click();
    await save(page);
    await expect(fieldError(page, 'Only ৳ 400.00 can be cleared')).toBeVisible();
    await amountOf(page, 'Payment', 'GRN-ZZT-7').fill('400');
    await save(page);
    await expect(toast(page)).toContainText('GRN dues cleared');
    await expect(page).toHaveURL(DUE_URL);
    expect(calls[2]?.body).toMatchObject({
      header: { isClearInvoice: true, chartofAccId: 0 },
      row: [{ purchaseReceiveId: 7, paidAmount: 400 }],
    });
  });
});

test('Supplier Payment with faked answers: pay by GRN and delete a payment', async ({ page }) => {
  const { calls } = await fakeForm(page);
  await signIn(page);

  await test.step('pay from a bank account with an adjustment', async () => {
    await page.goto(BY_GRN_URL);
    await expect(lines(page).first()).toContainText('ZZT supplier');
    await choose(page, 'Branch');
    await mode(page, 'Bank');
    await choose(page, 'Bank account', 'ZZT bank');
    await choose(page, 'Adjustment account', 'ZZT adjustment');
    await amountOf(page, 'Payment', 'GRN-ZZT-7').fill('500');
    await amountOf(page, 'VDS', 'GRN-ZZT-7').fill('20');
    await save(page);
    await expect(fieldError(page, 'Instrument / cheque no. is required')).toBeVisible();
    await expect(fieldError(page, /^Enter an adjustment on at least one GRN/)).toBeVisible();
    await page.getByLabel('Instrument / cheque no.').fill('ZZT-9');
    await amountOf(page, 'Adjustment', 'GRN-ZZT-8').fill('100');
    await save(page);
    await expect(toast(page)).toContainText('Payment saved');
    expect(calls[0]?.url).toMatch(/CreatePaymentByGRN$/);
    expect(calls[0]?.body).toMatchObject({
      header: { isBank: true, bankAccountId: 6, chartofAccId: 60, adjustingChartOfAccId: 70 },
      row: [
        { supplierId: FAKE_ID, purchaseReceiveId: 7, paidAmount: 500, vds: 20 },
        { supplierId: FAKE_ID, purchaseReceiveId: 8, paidAmount: 0, adjustmentAmount: 100 },
      ],
    });
  });

  await test.step('deleting a payment needs a reason', async () => {
    await fake(page, /\/GetPaidBillAmount\?/, {
      data: [payment],
      currentPage: 1,
      totalCount: 1,
      pageSize: 20,
    });
    await page.goto(PAID_URL);
    await rows(page).first().getByRole('button', { name: 'Delete payment' }).click();
    await dialog(page).getByRole('button', { name: 'Delete payment' }).click();
    await expect(dialog(page)).toContainText('Reason for deleting is required');
    await dialog(page).getByLabel('Reason for deleting').fill('ZZT wrong');
    await dialog(page).getByRole('button', { name: 'Delete payment' }).click();
    await expect(toast(page)).toContainText('Payment CP-ZZT deleted');
    expect(calls[1]?.url).toMatch(/InactivePayment$/);
    expect(calls[1]?.body).toMatchObject({
      duePaymentId: FAKE_ID,
      code: 'GRN-ZZT-7',
      deleteReason: 'ZZT wrong',
    });
  });
});

test.describe('on a phone', () => {
  test.use(PHONE);

  test('Supplier Payment on a phone: a tap on a GRN sets the amount', async ({ page }) => {
    const { sheet, tab, problems, rows: grns, button, choose: pick, closeSheet } = phoneForm(page);
    const { calls } = await fakeForm(page);
    await signIn(page);
    await page.goto(`/Accounts/SupplierPaymentCreate?supplierId=${FAKE_ID}`);
    await pick('Branch');
    await expect(problems).toHaveCount(0);

    await button('Save payment').click();
    await expect(problems).toContainText('1. Enter an amount on at least one GRN');
    await expect(tab(/^GRN/)).toHaveAttribute('aria-current', 'true');
    await grns.first().click();
    await sheet
      .getByLabel(/^Payment/)
      .first()
      .fill('800');
    await expect(sheet).toContainText('Only 700.00 is due');
    await sheet.getByRole('button', { name: /Pay all that is due/ }).click();
    await closeSheet();
    await expect(grns.first()).toContainText('700');
    await expect(problems).toHaveCount(0);

    await button('Save payment').click();
    await expect(toast(page)).toContainText('Payment saved');
    expect(calls[0]?.body).toMatchObject({ row: [{ purchaseReceiveId: 7, paidAmount: 700 }] });
  });
});
