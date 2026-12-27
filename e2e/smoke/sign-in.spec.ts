import { expect, test } from '@playwright/test';
import { hasAccount, MOCK_PASSWORD, NEEDS_ACCOUNT, submitLogin } from '../support/session';

const LIST_URL = '/SystemSetup/Department';
const REFUSED = `
  <div class="alert alert-danger"><span>Incorrect password. 2 attempts left.</span></div>
  <input name="Password" class="form-control is-invalid" />`;

test('the old address opens the sign-in page, which shows why the server refused', async ({
  page,
}) => {
  const posts: string[] = [];
  await page.context().route('**/__legacy/', (route) => {
    posts.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: REFUSED });
  });

  await page.goto('/__legacy/Account/Login');
  await expect(page).toHaveURL('/Account/Login');
  await submitLogin(page, 'admin', MOCK_PASSWORD);
  await expect(page.getByText('This is the demo account.')).toBeVisible();
  expect(posts).toEqual([]);

  await submitLogin(page, 'zzt.nobody', 'not-sent');
  await expect(page.getByText('Incorrect password. 2 attempts left.')).toBeVisible();
  expect(posts).toHaveLength(1);
});

test('the real account signs in once and again after the session has ended', async ({ page }) => {
  test.skip(!hasAccount, NEEDS_ACCOUNT);
  const list = page.getByRole('heading', { name: 'Item Department', level: 1 });

  await page.goto(LIST_URL);
  await expect(page).toHaveURL(/returnUrl=%2FSystemSetup%2FDepartment$/);
  await submitLogin(page);
  await expect(list).toBeVisible({ timeout: 20_000 });

  await page.context().clearCookies();
  await page.reload();
  await expect(page).toHaveURL(/returnUrl=%2FSystemSetup%2FDepartment$/);
  await submitLogin(page);
  await expect(list).toBeVisible({ timeout: 20_000 });
});
