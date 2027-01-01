import { expect, test } from '@playwright/test';
import { filterChip } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('the filters of a list are hidden until the filter button opens them', async ({ page }) => {
  const show = page.getByRole('button', { name: 'Show filters' });
  const hide = page.getByRole('button', { name: 'Hide filters' });
  const tabs = page.getByRole('radiogroup', { name: 'View' });
  const search = page.getByLabel('Search items');

  await signIn(page);
  await page.goto('/SystemSetup/ItemProfile');
  await expect(page.locator('tbody tr.ant-table-row').first()).toBeVisible();
  await expect(search).toBeVisible();
  await expect(filterChip(page, 'Department')).toHaveCount(0);
  await expect(tabs).toHaveCount(0);

  await show.click();
  await expect(filterChip(page, 'Department')).toBeVisible();
  await tabs.getByText('Inactive').click();
  await expect(page).toHaveURL(/view=inactive/);

  await hide.click();
  await expect(filterChip(page, 'Department')).toHaveCount(0);
  await expect(tabs).toHaveCount(0);
  await expect(page.locator('.ant-badge-dot')).toBeVisible();

  await search.fill('zzt');
  await page.getByRole('button', { name: 'View', exact: true }).first().click();
  await expect(page).toHaveURL(/q=zzt/);
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(search).toHaveValue('');
});
