import { expect as baseExpect, test } from '@playwright/test';
import {
  button,
  catchPrint,
  choose,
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
