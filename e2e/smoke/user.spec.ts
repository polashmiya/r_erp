import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const USER_ROOT = '/SystemSetup/User';
const USER_URL = `${USER_ROOT}/Index`;
const ROLE = 'ZZT smoke role';
const LOGIN_ID = 'zzt.smoke';
const EMAIL = 'zzt.smoke@example.com';
const PHONE = '01000000000';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('User on the real server: list, one reused test user, edit, lock and status', async ({
  page,
}) => {
  test.slow();
  const lastName = `smoke ${testCode()}`;
  const row = page.locator('tr', { hasText: EMAIL });
  const dialog = page.getByRole('dialog');

  const field = (name: string) => page.getByRole('textbox', { name, exact: true });
  const picker = (name: string) => page.getByRole('combobox', { name, exact: true });

  const findUser = async () => {
    const found = page.waitForResponse(
      (r) => r.url().includes('/GetUsers?') && r.url().includes('search=zzt'),
    );
    await page.goto(`${USER_URL}?q=${EMAIL}`);
    return (await (await found).json()).totalCount as number;
  };

  const chooseFirst = async (name: string) => {
    await picker(name).click();
    await expect(picker(name)).toHaveAttribute('aria-expanded', 'true');
    await picker(name).press('Enter');
    await picker(name).press('Escape');
  };

  const setLock = async (name: 'Lock' | 'Unlock') => {
    await row.getByRole('button', { name, exact: true }).click();
    await dialog.getByRole('button', { name, exact: true }).click();
    await expect(page.getByText(name === 'Lock' ? /” locked$/ : /” unlocked$/)).toBeVisible();
  };

  await signIn(page);

  await test.step('the list is paged by the server and counts match', async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetUsers?'));
    await page.goto(USER_ROOT);
    const body = await (await list).json();
    await expect(page).toHaveURL(new RegExp(`${USER_URL}$`));
    expect(body.pageSize).toBe(25);
    await expect(page.getByText(`of ${body.totalCount}`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export' })).toBeEnabled();
  });

  await test.step('the form checks its fields and the access scope', async () => {
    await page.goto(`${USER_ROOT}/Create`);
    await field('Email').fill('not an email');
    await field('Username').fill('a b');
    await chooseFirst('Business units');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('First name is required')).toBeVisible();
    await expect(page.getByText('Enter a valid email address')).toBeVisible();
    await expect(page.getByText('Use at least 3 characters and no spaces')).toBeVisible();
    await expect(page.getByText('Choose at least one branch of')).toBeVisible();
  });

  if ((await findUser()) === 0) {
    await test.step('create the test user with the test role and one warehouse', async () => {
      const password = `Zz1!${randomUUID()}`;
      await page.goto(`${USER_ROOT}/Create`);
      await field('First name').fill('ZZT');
      await field('Last name').fill('smoke');
      await field('Email').fill(EMAIL);
      await field('Mobile number').fill(PHONE);
      await field('Username').fill(LOGIN_ID);
      await field('Password').fill(password);
      await field('Confirm new password').fill(password);
      await picker('Role').fill(ROLE);
      await picker('Role').press('Enter');
      await chooseFirst('Business units');
      await chooseFirst('Branches');
      await chooseFirst('Warehouses');
      await expect(page.getByText('Business units: 1 · Branches: 1 · Warehouses: 1')).toBeVisible();
      await page.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText('“ZZT smoke” created')).toBeVisible();
      expect(await findUser()).toBe(1);
    });
  }

  await expect(row).toContainText(ROLE);

  await test.step('unlock and activate when the last run left the user closed', async () => {
    if (await row.getByRole('button', { name: 'Unlock', exact: true }).isVisible())
      await setLock('Unlock');
    const activate = row.getByRole('switch', { name: 'Activate', exact: true });
    if (await activate.isVisible()) await activate.click();
    await expect(row.getByRole('switch', { name: 'Deactivate' })).toBeChecked();
  });

  await test.step('edit saves the name and keeps role, email and scope', async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(field('Email')).toHaveValue(EMAIL);
    await expect(page.getByText('Business units: 1 · Branches: 1 · Warehouses: 1')).toBeVisible();
    await expect(page.getByText('Current', { exact: true })).toBeVisible();
    await field('Last name').fill(lastName);
    const saved = page.waitForResponse((r) => r.url().includes('/UpdateUser?'));
    await page.getByRole('button', { name: 'Save changes' }).click();
    expect((await saved).request().method()).toBe('PUT');
    await expect(page.getByText(`“ZZT ${lastName}” saved`)).toBeVisible();
    await expect(row).toContainText(`ZZT ${lastName}`);
    await expect(row).toContainText(ROLE);
  });

  await test.step('leave the user inactive and locked', async () => {
    await row.getByRole('switch', { name: 'Deactivate' }).click();
    await expect(page.getByText(/” deactivated/)).toBeVisible();
    await expect(row).toContainText('Inactive');
    await setLock('Lock');
    await expect(row).toContainText('Locked');
  });
});
