import { expect as baseExpect, test, type Page } from '@playwright/test';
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

const DISPOSED = 'GetItemDisposeAnalysisReport';
const ADJUSTED = 'GetItemAdjustmentAnalysisReport';
const PERIOD = ['1 Jan 2026', '30 Dec 2026'];

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use({ actionTimeout: 20_000 });

test.beforeEach(async ({ page }) => {
  await catchPrint(page);
  await signIn(page);
});

const asks = (page: Page, ...parts: string[]) =>
  page.waitForRequest((request) => parts.every((part) => request.url().includes(part)));

interface Disposed {
  TotalRecords: number;
  GrandDisposeCost: number;
  DimId: number;
  DimName: string;
  GrpName: string;
  DisposeCost: number;
  ItemDisposeId: number | null;
}

interface Adjusted {
  DimId: number;
  DimName: string;
  AdjustmentCost: number;
  ItemAdjustmentId: number | null;
}

interface DisposedMonth {
  MonthKey: string;
  GroupName: string;
  DisposeCost: number;
}

test('Item disposal on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/ItemDisposalReport');
  await setPeriod(page, PERIOD);

  await test.step('every dispose, with the totals of all pages', async () => {
    const answer = await view<Disposed[]>(page, DISPOSED);
    const [first] = answer;
    expect(first!.TotalRecords).toBeGreaterThan(answer.length);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'DisposeCost')));
    await expect(page.locator('.erp-report__tools')).toContainText(money(first!.GrandDisposeCost));
    const own = answer.find((row) => row.ItemDisposeId)!;
    await expect(page.getByRole('link', { name: own.DimName })).toHaveAttribute(
      'href',
      `/Inventory/ItemDisposeView?id=${own.ItemDisposeId}`,
    );
    const old = answer.find((row) => !row.ItemDisposeId)!;
    const items = asks(page, DISPOSED, `disposeIds=${old.DimId}&`, 'isDetails=true');
    await page.getByRole('button', { name: old.DimName }).click();
    await items;
    await expect(dialog(page).locator('.ant-table-summary')).toContainText(money(old.DisposeCost));
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('categories by supplier, and the disposes behind one category', async () => {
    await choose(page, 'View by', 'Category');
    await choose(page, 'Group by', 'Supplier');
    await page.getByRole('combobox', { name: 'Limit by', exact: true }).click();
    await expect(
      page.locator('.ant-select-item-option:visible').filter({ hasText: 'Disposals' }),
    ).toHaveCount(1);
    await page.keyboard.press('Escape');
    const answer = await view<Disposed[]>(page, DISPOSED);
    const groups = new Set(answer.map((row) => row.GrpName)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(groups);
    const disposes = asks(page, DISPOSED, 'viewByTypeId=1', 'isDetails=false');
    await rows(page).locator('.erp-linkbtn').first().click();
    await disposes;
    await expect(dialog(page).locator('.ant-table-row').first()).toContainText('ID-');
    await dialog(page).getByRole('button', { name: 'Close', exact: true }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  await test.step('month by month, grouped by month or by category', async () => {
    await choose(page, 'Show', 'Month by month');
    const answer = await view<DisposedMonth[]>(page, 'GetItemDisposeMonthSummary');
    const months = new Set(answer.map((row) => row.MonthKey)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(months);
    await expect(totals(page)).toContainText(money(sumOf(answer, 'DisposeCost')));
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain('Item disposal month by month');

    await choose(page, 'Group by', 'Category');
    const same = await view<DisposedMonth[]>(page, 'GetItemDisposeMonthSummary');
    const categories = new Set(same.map((row) => row.GroupName)).size;
    await expect(rows(page).filter({ hasText: 'Subtotal' })).toHaveCount(categories);
  });
});

test('Stock adjustment on the real server agrees with its answers', async ({ page }) => {
  await page.goto('/Reports/StockAdjustmentReport');
  await setPeriod(page, PERIOD);
  let chosen: Adjusted;

  await test.step('every adjustment, each a link to its page', async () => {
    const answer = await view<Adjusted[]>(page, ADJUSTED);
    chosen = answer.find((row) => row.ItemAdjustmentId)!;
    await expect(totals(page)).toContainText(money(sumOf(answer, 'AdjustmentCost')));
    const opened = page.context().waitForEvent('page');
    await page.getByRole('link', { name: chosen.DimName }).click();
    const adjustment = await opened;
    await expect(adjustment.getByText(chosen.DimName).first()).toBeVisible({ timeout: 60_000 });
    await adjustment.close();
  });

  await test.step('the stock movement before one adjustment', async () => {
    await choose(page, 'Show', 'Stock movement');
    await expect(page.getByRole('combobox', { name: 'View by', exact: true })).toHaveCount(0);
    await button(page, 'View').click();
    await expect(page.getByText('Adjustment No. is required')).toBeVisible();
    await page.getByRole('combobox', { name: 'Adjustment No.', exact: true }).fill(chosen.DimName);
    await page
      .locator('.ant-select-item-option:visible')
      .filter({ hasText: chosen.DimName })
      .click();
    const asked = asks(page, 'GetItemAdjustmentStockMovement', `adjustmentId=${chosen.DimId}&`);
    const items = await view<object[]>(page, 'GetItemAdjustmentStockMovement');
    await asked;
    await expect(rows(page)).toHaveCount(items.length);
    await expect(page.locator('.erp-report__tools')).toContainText('Days 30');
    await button(page, 'Print').click();
    await expect.poll(() => printed(page)).toContain(chosen.DimName);
  });
});
