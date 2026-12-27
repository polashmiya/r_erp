import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const PAGE_URL = '/SystemSetup/BusinessConfig/Index';
const CONFIG_URL = '**/SystemSetup/BusinessConfig/GetBusinessConfig?*';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('Business Configuration on the real server: every rule shows its real state', async ({
  page,
}) => {
  await signIn(page);
  const answer = page.waitForResponse(CONFIG_URL);
  await page.goto(PAGE_URL);
  const { data } = (await (await answer).json()) as { data: Record<string, boolean> };
  expect(Object.keys(data).length).toBeGreaterThan(0);

  await expect(page.getByRole('heading', { name: 'Business Configuration' })).toBeVisible();
  for (const [code, enabled] of Object.entries(data)) {
    const row = page.locator('tr', { hasText: code });
    await expect(row.getByText(enabled ? 'On' : 'Off', { exact: true })).toBeVisible();
  }
});
