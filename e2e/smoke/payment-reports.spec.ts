import { expect as baseExpect, test } from '@playwright/test';
import {
  button,
  catchPrint,
  choose,
  dialog,
  money,
  printed,
  rows,
  setPeriod,
  sumOf,
  totals,
  view,
} from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const PAYMENTS = 'GetPaymentMethodCollectionSummary';
const REGISTER = 'GetInvoiceRegisterReport';
const PERIOD = ['1 Sep 2026', '3 Sep 2026'];

interface PaymentRow {
  MethodOfPayment: string;
  NetAmount: number;
  FooterJson: string;
}

interface PaidBillRow {
  ReceiptNo: string;
  Amount: number;
  TotalRecords: number;
}

interface BillRow {
  InvoiceNo: string;
  RowAsJson: string;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

test.beforeEach(async ({ page }) => {
  await catchPrint(page);
  await signIn(page);
});

test('Payment collections on the real server agree with its answers', async ({ page }) => {
  await page.goto('/Reports/PaymentReport');
  await setPeriod(page, PERIOD);

  await test.step('by payment method, with the bills under it', async () => {
    const answer = await view<PaymentRow[]>(page, PAYMENTS);
    await expect(totals(page).first()).toContainText(money(sumOf(answer, 'NetAmount')));
    const [bills] = JSON.parse(answer[0]!.FooterJson) as { GrandTotal: number }[];
    await expect(page.getByRole('row', { name: 'Total of the bills' })).toContainText(
      money(bills!.GrandTotal),
    );
  });

  await test.step('day by day, printed and exported', async () => {
    await choose(page, 'Group by', 'Day');
    const answer = await view<PaymentRow[]>(page, PAYMENTS);
    await expect(page.locator('tr.is-group')).toHaveCount(3);
    await expect(page.locator('tr.is-group').first()).toContainText('1 Sep 2026');
    await expect(totals(page).first()).toContainText(money(sumOf(answer, 'NetAmount')));
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Bills of this period');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^PaymentCollections_\d{8}\.xlsx$/);
  });

  await test.step('bill by bill', async () => {
    await choose(page, 'Show', 'Details, payment by payment');
    await expect(page.getByRole('combobox', { name: 'Group by' })).toHaveCount(0);
    const [first] = await view<PaidBillRow[]>(page, PAYMENTS);
    await expect(rows(page).first()).toContainText(first!.ReceiptNo);
  });
});

test('Invoice register on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/InvoiceRegisterReport');
  await setPeriod(page, ['24 Sep 2026', '24 Sep 2026']);
  let bill: BillRow;

  await test.step('the bills of a day, and all of one bill', async () => {
    const answer = await view<BillRow[]>(page, REGISTER);
    bill = answer[0]!;
    const items = JSON.parse(bill.RowAsJson) as { ItemName: string; NetPayable: number }[];
    const row = rows(page).filter({ hasText: bill.InvoiceNo });
    await expect(row).toContainText(money(sumOf(items, 'NetPayable')));
    await row.locator('.erp-linkbtn').click();
    await expect(dialog(page).locator('tbody tr.ant-table-row')).toHaveCount(items.length);
    await expect(dialog(page)).toContainText(items[0]!.ItemName.trim());
    await dialog(page).getByText('Mark the copy as a duplicate').click();
    await dialog(page).getByRole('button', { name: 'Print', exact: true }).click();
    await expect.poll(() => printed(page)).toContain(`Bill ${bill.InvoiceNo} (duplicate)`);
    const download = page.waitForEvent('download');
    await dialog(page).getByRole('button', { name: 'Receipt PDF' }).click();
    expect((await download).suggestedFilename()).toBe(`Invoice_${bill.InvoiceNo}.pdf`);
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('the items of every bill, under the bill they are on', async () => {
    await choose(page, 'Show', 'Details, item by item');
    await choose(page, 'Group by', 'Bill No.');
    await view<BillRow[]>(page, REGISTER);
    const heading = page.locator('tr.is-group').filter({ hasText: bill.InvoiceNo });
    await expect(heading).toHaveCount(1);
  });

  await test.step('one bill by its number', async () => {
    await button(page, 'Reset').click();
    await setPeriod(page, ['24 Sep 2026', '24 Sep 2026']);
    await page.getByRole('combobox', { name: 'Bill No.', exact: true }).fill(bill.InvoiceNo);
    await page.locator('.ant-select-item-option:visible', { hasText: bill.InvoiceNo }).click();
    await page.keyboard.press('Escape');
    const answer = await view<BillRow[]>(page, REGISTER);
    expect(answer).toHaveLength(1);
    await expect(rows(page)).toHaveCount(1);
  });
});
