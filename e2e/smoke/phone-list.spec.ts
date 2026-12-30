import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('a list on a phone: header, tabs, filter sheet, sorting and row actions', async ({ page }) => {
  let calls = 0;
  page.on('request', (request) => {
    if (/GetItemList/.test(request.url())) calls += 1;
  });
  const rows = page.locator('.erp-cards__item');
  const filters = page.getByRole('region', { name: 'Filters' });
  const sheet = page.getByRole('dialog');

  await signIn(page);
  await page.goto('/SystemSetup/ItemProfile');
  await expect(rows.first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'New item' })).toBeVisible();

  await test.step('all filters are in one sheet and only View applies them', async () => {
    const before = calls;
    await filters.getByRole('button', { name: 'Filters' }).click();
    await sheet.getByRole('button', { name: /^Department/ }).click();
    const option = sheet.getByRole('option').first();
    const name = await option.innerText();
    await option.click();
    await expect(sheet.getByRole('button', { name: /^Department/ })).toContainText(name);
    expect(calls).toBe(before);
    await sheet.getByRole('button', { name: 'View' }).click();
    await expect(filters.getByRole('button', { name: /Department/ })).toContainText(name);
    await expect.poll(() => page.url()).toContain('departmentIds=');
    await filters.getByRole('button', { name: /Department/ }).click();
    await sheet.getByRole('button', { name: 'Clear all' }).click();
    await expect.poll(() => page.url()).not.toContain('departmentIds=');
  });

  await test.step('sorting', async () => {
    await filters.getByRole('button', { name: 'Sort by' }).click();
    await sheet
      .getByRole('button', { name: /high to low/ })
      .first()
      .click();
    await expect.poll(() => page.url()).toContain('sort=-');
  });

  await test.step('a row opens its actions under its own name', async () => {
    await expect(rows.first()).toBeVisible();
    const title = await rows.first().locator('.erp-cards__title').innerText();
    await rows.first().getByRole('button', { name: 'More actions' }).click();
    await expect(sheet).toContainText(title.split('\n')[0]!);
    await sheet.getByRole('button', { name: 'View' }).click();
    await expect(page).toHaveURL(/ItemProfileView/);
  });
});
