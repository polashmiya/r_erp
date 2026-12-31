import { expect as baseExpect, type Page } from '@playwright/test';

const expect = baseExpect.configure({ timeout: 20_000 });

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
export const rows = (page: Page) => page.locator('tbody tr.ant-table-row');
export const totals = (page: Page) => page.locator('.ant-table-summary');
export const dialog = (page: Page) => page.getByRole('dialog').first();

export const money = (value: number) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    value,
  );

export const sumOf = <Row extends object>(list: Row[], key: keyof Row) =>
  list.reduce((sum, row) => sum + Number(row[key]), 0);

export async function choose(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.locator('.ant-select-item-option:visible').filter({ hasText: option }).first().click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.ant-select-dropdown:visible:not([class*="-leave"])')).toHaveCount(0);
}

export async function setDays(page: Page, label: string, [from, to]: string[]) {
  const start = page.getByLabel(label).first();
  await start.click();
  for (const date of [from!, to!]) {
    await page.keyboard.press('Control+A');
    await page.keyboard.type(date);
    await page.keyboard.press('Enter');
  }
  await expect(
    page.locator('.ant-picker-range').filter({ has: start }).locator('input').last(),
  ).toHaveValue(to!);
}

export const setPeriod = (page: Page, period: string[]) => setDays(page, 'Period', period);

export async function view<Answer>(page: Page, url: string, by = 'View'): Promise<Answer> {
  const answer = page.waitForResponse((response) => response.url().includes(`/Reports/${url}?`));
  await button(page, by).click();
  return (await (await answer).json()) as Answer;
}

export const catchPrint = (page: Page) =>
  page.addInitScript(() => {
    window.print = () => {
      const sheet = document.querySelector('.erp-print');
      sessionStorage.setItem('printed', `${sheet?.className} ${sheet?.textContent}`);
      window.dispatchEvent(new Event('afterprint'));
    };
  });

export const printed = (page: Page) => page.evaluate(() => sessionStorage.getItem('printed'));
