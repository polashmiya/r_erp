import { expect as baseExpect, test, type Page } from '@playwright/test';
import {
  button,
  catchPrint,
  choose,
  dialog,
  money,
  printed,
  rows,
  setDays,
  setPeriod,
  sumOf,
  totals,
  view,
} from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

const BY_SUPPLIER = 'GetSupplierAnalysisReport';
const SALES = 'GetSalesAnalysisReport';
const PROFIT = 'GetProfitLossSummaryDetails';
const PRODUCT_DISCOUNT = 'GetProductDiscountReport';
const SPECIAL_DISCOUNT = 'GetSpecialDiscountReport';
const CUSTOMERS = 'GetCustomerAnalysisReport';
const DAY = /\d+ \w+ \d{4}/;
const MOVED_PERIOD = ['1 Aug 2026', '31 Aug 2026'];
const SALES_PERIOD = ['1 Sep 2026', '30 Sep 2026'];

interface SupplierRow {
  SupplierID: number;
  SupplierName: string;
  SoldAmtSale: number;
  RcvAmt: number;
}

interface SalesRow {
  TotalRecords: number;
  DepartmentId: number;
  CategoryId: number;
  Category: string;
  SupplierId: number;
  Supplier: string;
  NetSaleAmt: number;
  CostAmt: number;
  FooterJson: string;
}

interface DiscountRow {
  DiscountId: number;
  Transactions: number;
  Net: number;
  Balance: number;
}

interface CustomerRow {
  CustomerId: number;
  NetAmount: number;
  Quantity: number;
  AvgCostAmount: number;
  FooterJson: string;
}

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

test.beforeEach(async ({ page }) => {
  await catchPrint(page);
  await signIn(page);
});

const asks = (page: Page, ...parts: string[]) =>
  page.waitForRequest((request) => parts.every((part) => request.url().includes(part)));

async function openTab(page: Page, name: string, subtitle: string) {
  await page.locator('.erp-tabs').getByText(name, { exact: true }).click();
  await expect(page.getByText(subtitle)).toBeVisible();
}

test('Supplier analysis on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/SupplierAnalysisReport');
  const suppliers = page.getByRole('combobox', { name: 'Supplier', exact: true });
  const options = page.locator('.ant-select-item-option:visible');

  await test.step('needs at least one supplier', async () => {
    await setPeriod(page, MOVED_PERIOD);
    await button(page, 'View').click();
    await expect(page.getByText('Supplier is required')).toBeVisible();
  });

  const answer = await test.step('two suppliers with their totals, print and Excel', async () => {
    await suppliers.click();
    await options.nth(0).click();
    await options.nth(1).click();
    await page.keyboard.press('Escape');
    const answers: Promise<SupplierRow[]>[] = [];
    page.on('response', (response) => {
      if (response.url().includes(BY_SUPPLIER)) answers.push(response.json());
    });
    await button(page, 'View').click();
    await expect(rows(page)).toHaveCount(2);
    const found = (await Promise.all(answers)).flat();
    expect(found).toHaveLength(2);
    await expect(rows(page).first()).toContainText(found[0]!.SupplierName.trim());
    const sold = sumOf(found, 'SoldAmtSale');
    await expect(totals(page)).toContainText(sold ? money(sold) : '—');

    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Supplier analysis summary');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^SupplierAnalysis_\d{8}\.xlsx$/);
    return found;
  });

  await test.step('the items of one supplier, from its row and as a report', async () => {
    const { SupplierID, SupplierName } = answer[0]!;
    const own = [BY_SUPPLIER, `supplierIds=${SupplierID}&`, 'isDetails=true'];
    const items = asks(page, ...own);
    await rows(page).first().locator('.erp-linkbtn').click();
    await items;
    await expect(dialog(page)).toContainText(SupplierName.trim());
    await expect(dialog(page).getByRole('columnheader', { name: 'Barcode' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await choose(page, 'Show', 'Details');
    const details = asks(page, BY_SUPPLIER, 'isDetails=true');
    await button(page, 'View').click();
    expect((await details).url()).toMatch(/supplierIds=\d+&/);
    await expect(page.getByRole('columnheader', { name: 'Average cost' })).toBeVisible();
  });
});

test('Sales analysis on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/SalesAnalysisReport');
  await setPeriod(page, SALES_PERIOD);

  await test.step('categories with the items behind one of them', async () => {
    await choose(page, 'View by', 'Category');
    const answer = await view<SalesRow[]>(page, SALES);
    const { Category, CategoryId, DepartmentId, NetSaleAmt } = answer[0]!;
    await expect(totals(page)).toContainText(money(sumOf(answer, 'NetSaleAmt')));
    const items = asks(
      page,
      SALES,
      `departmentIds=${DepartmentId}&categoryIds=${CategoryId}&`,
      'isDetails=true',
    );
    await rows(page).first().locator('.erp-linkbtn').click();
    await items;
    await expect(dialog(page)).toContainText(Category);
    await expect(dialog(page).locator('tbody tr.ant-table-row').first()).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(NetSaleAmt).toBeGreaterThan(0);
  });

  await test.step('suppliers grouped by category, limited, print and Excel', async () => {
    await choose(page, 'View by', 'Supplier');
    await choose(page, 'Group by', 'Category');
    await choose(page, 'Limit by', 'Net sale');
    await page.getByLabel('From', { exact: true }).fill('100000');
    const answer = await view<SalesRow[]>(page, SALES);
    expect(Math.min(...answer.map((row) => row.NetSaleAmt))).toBeGreaterThanOrEqual(100_000);
    const groups = new Set(answer.map((row) => row.Category)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(groups);

    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Sales analysis summary');
    expect(await printed(page)).toContain('Grouped by Category');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^SalesAnalysis_\d{8}\.xlsx$/);
  });

  await test.step('item by item, for one department', async () => {
    await choose(page, 'Show', 'Details');
    await page.getByRole('combobox', { name: 'Department', exact: true }).click();
    await page.locator('.ant-select-item-option:visible').first().click();
    await page.keyboard.press('Escape');
    const request = asks(page, SALES, 'isDetails=true');
    await button(page, 'View').click();
    expect((await request).url()).toMatch(/departmentIds=\d+&/);
    await expect(page.getByRole('columnheader', { name: 'Barcode' })).toBeVisible();
    await expect(totals(page)).toBeVisible();
  });
});

test('Net profit and loss on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/NetProfitLossReport');
  await setPeriod(page, SALES_PERIOD);
  const statement = page.locator('.erp-table').filter({ hasText: 'Profit statement' });
  const profitLine = statement.locator('tbody tr.ant-table-row').last();

  await test.step('the profit of the rows is the profit of the statement', async () => {
    const answer = await view<SalesRow[]>(page, PROFIT);
    const [footer] = JSON.parse(answer[0]!.FooterJson);
    const profit = sumOf(answer, 'NetSaleAmt') - sumOf(answer, 'CostAmt');
    await expect(totals(page).first()).toContainText(money(profit));
    await expect(profitLine).toContainText(money(profit));

    await statement.getByRole('checkbox', { name: 'Deduct VAT' }).uncheck();
    await expect(profitLine).toContainText(money(profit + footer.VATAmount));
  });

  await test.step('it is printed with the statement, and opens the items', async () => {
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toMatch(/Net profit and loss summary.*Net profit/);
    const items = asks(page, PROFIT, 'isDetails=true');
    await rows(page).first().locator('.erp-linkbtn').click();
    await items;
    await expect(dialog(page).getByRole('columnheader', { name: 'Barcode' })).toBeVisible();
  });
});

test('Discount report on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/DiscountReport');

  await test.step('the discounts and the items of one', async () => {
    const answer = await view<DiscountRow[]>(page, PRODUCT_DISCOUNT);
    await expect(rows(page)).toHaveCount(answer.length);
    const items = asks(
      page,
      PRODUCT_DISCOUNT,
      `discountIds=${answer[0]!.DiscountId}&`,
      'isDetails=true',
    );
    await rows(page).first().locator('.erp-linkbtn').click();
    await items;
    await expect(dialog(page).getByRole('columnheader', { name: 'Regular price' })).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('choosing a discount chooses its days', async () => {
    await openTab(page, 'Product discount sales', 'What was sold with a product discount');
    await page.getByRole('combobox', { name: 'Discount', exact: true }).click();
    const option = page.locator('.ant-select-item-option:visible').first();
    await expect(option).toContainText(DAY);
    const days = DAY.exec(await option.innerText())![0];
    await option.click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.ant-picker-range input').first()).toHaveValue(days);
    await button(page, 'Reset').click();
  });

  await test.step('what was sold by supplier, printed and exported', async () => {
    await setPeriod(page, SALES_PERIOD);
    await choose(page, 'View by', 'Supplier');
    const answer = await view<DiscountRow[]>(page, PRODUCT_DISCOUNT);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'Net')));
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Product discount sales summary');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^ProductDiscountSales_\d{8}\.xlsx$/);
  });

  await test.step('the bills of a special discount', async () => {
    await openTab(page, 'Special discount sales', 'a special discount at the counter');
    await setPeriod(page, SALES_PERIOD);
    const [first] = await view<DiscountRow[]>(page, SPECIAL_DISCOUNT);
    await rows(page).first().locator('.erp-linkbtn').click();
    await dialog(page).locator('.ant-segmented').getByText('Bills', { exact: true }).click();
    await expect(dialog(page).getByRole('columnheader', { name: 'Customer code' })).toBeVisible();
    await expect(dialog(page)).toContainText(
      `of ${new Intl.NumberFormat('en-IN').format(first!.Transactions)}`,
    );
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('what suppliers owe up to a date', async () => {
    await openTab(page, 'Contribution balance', 'What suppliers still owe');
    await expect(page.getByLabel('Period')).toHaveCount(0);
    const answer = await view<DiscountRow[]>(page, PRODUCT_DISCOUNT);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'Balance')));
    await expect(rows(page).first().locator('.erp-linkbtn')).toHaveCount(0);
  });
});

test('Customer analysis on the real server agrees with its answers', async ({ page }) => {
  const close = async () => {
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };
  const grandOf = (list: CustomerRow[]) => (JSON.parse(list[0]!.FooterJson) as CustomerRow[])[0]!;
  await page.goto('/Reports/CustomerAnalysis');
  await setPeriod(page, SALES_PERIOD);

  await test.step('the customers, the total of all pages and the bills of one', async () => {
    const answer = await view<CustomerRow[]>(page, CUSTOMERS);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'NetAmount')));
    await expect(page.locator('.erp-report__tools')).toContainText(
      `Net sale ${money(grandOf(answer).NetAmount)}`,
    );
    const second = answer[1]!;
    const bills = asks(page, CUSTOMERS, `customerIds=${second.CustomerId}&`, 'isDetails=true');
    await rows(page).nth(1).locator('.erp-linkbtn').click();
    await bills;
    await expect(rows(page).last()).toBeVisible();
    await expect(dialog(page).getByRole('columnheader', { name: 'Sales person' })).toBeVisible();
    await close();
  });

  await test.step('the best customers only, printed and exported', async () => {
    await choose(page, 'Limit by', 'Top customers');
    await page.getByLabel('How many').fill('5');
    const answer = await view<CustomerRow[]>(page, CUSTOMERS);
    expect(answer).toHaveLength(5);
    await expect(rows(page)).toHaveCount(5);
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Top 5 by Net sale');
    const download = page.waitForEvent('download');
    await button(page, 'Export').click();
    expect((await download).suggestedFilename()).toMatch(/^Customers_\d{8}\.xlsx$/);
  });

  await test.step('the items customers bought', async () => {
    await openTab(page, 'Items bought', 'Which items customers bought');
    await setPeriod(page, SALES_PERIOD);
    const [first] = await view<CustomerRow[]>(page, CUSTOMERS);
    await expect(rows(page).first()).toContainText(money(first!.AvgCostAmount / first!.Quantity));
    await choose(page, 'Show', 'Details, item by item');
    await view(page, CUSTOMERS);
    await button(page, 'Print').click();
    await expect(page.getByText('too many to print')).toBeVisible();
  });

  await test.step('who did not come back', async () => {
    await openTab(page, 'Did not come back', 'bought in one period and not in another');
    await setDays(page, 'Bought in', ['1 Sep 2026', '10 Sep 2026']);
    await setDays(page, 'Did not buy in', ['11 Sep 2026', '20 Sep 2026']);
    const answer = asks(page, CUSTOMERS, 'compareFromDate=2026-09-11&', 'toDate=2026-09-10&');
    await button(page, 'View').click();
    const lost = (await (await (await answer).response())!.json()) as CustomerRow[];
    await expect(rows(page).first().locator('.erp-linkbtn')).toBeVisible();
    await expect(page.locator('.erp-report__tools')).toContainText(money(grandOf(lost).NetAmount));
  });
});
