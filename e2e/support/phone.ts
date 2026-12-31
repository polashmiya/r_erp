import { expect as baseExpect, type Page } from '@playwright/test';

export const PHONE = {
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
};

const expect = baseExpect.configure({ timeout: 20_000 });

export function phoneForm(page: Page) {
  const sheets = page.locator('.erp-sheet:visible');
  const sheet = sheets.last();

  return {
    sheets,
    sheet,
    problems: page.locator('.erp-fbar').getByRole('alert'),
    rows: page.locator('.erp-brief tbody tr'),
    tab: (name: RegExp) => page.locator('.erp-ftabs').getByRole('button', { name }),
    add: (name: string) => page.getByRole('button', { name }),
    button: (name: string) => page.locator('.erp-fbar').getByRole('button', { name, exact: true }),

    async choose(label: string, option: string | RegExp = '', typed = '') {
      const open = await sheets.count();
      await page.getByRole('combobox', { name: label }).last().click();
      if (typed) await sheet.getByRole('textbox').fill(typed);
      const found = page.getByRole('option').filter({ hasText: option }).first();
      await expect(found).toBeVisible();
      await found.click();
      await expect(sheets).toHaveCount(open);
    },

    async closeSheet(name = 'Done') {
      await sheet.getByRole('button', { name, exact: true }).click();
      await expect(sheets).toHaveCount(0);
    },
  };
}

export const fake = (page: Page, url: RegExp, data: unknown) =>
  page
    .context()
    .route(url, (route) => route.fulfill({ json: { success: true, message: '', data } }));
