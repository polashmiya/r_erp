import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn, testCode } from '../support/session';

const ROLE_ROOT = '/SystemSetup/UserRole';
const ROLE_URL = `${ROLE_ROOT}/Index`;
const ROLE = 'ZZT smoke role';
const SCREEN = 'Unit of Measurement';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('User Role on the real server: list, one reused test role, permissions and duplicate name', async ({
  page,
}) => {
  test.slow();
  const note = `Smoke ${testCode()}`;
  const row = page.locator('tr', { hasText: ROLE });
  const permission = (action: string) =>
    page.getByRole('checkbox', { name: `${SCREEN}: ${action}`, exact: true });

  const openList = async () => {
    const list = page.waitForResponse((r) => r.url().includes('/GetAllRole'));
    await page.goto(ROLE_ROOT);
    const roles: { RoleName: string }[] = await (await list).json();
    await expect(page).toHaveURL(new RegExp(`${ROLE_URL}$`));
    return roles;
  };

  const findScreen = () => page.getByLabel('Search screens').fill(SCREEN);

  const openRole = async () => {
    await row.getByRole('button', { name: 'Edit' }).click();
    await expect(page.getByRole('heading', { name: `Edit ${ROLE}` })).toBeVisible();
    await findScreen();
  };

  await signIn(page);
  const roles = await openList();

  await test.step('the list shows every role', async () => {
    await expect(page.getByRole('heading', { name: 'User Role', exact: true })).toBeVisible();
    await expect(page.getByText(`of ${roles.length}`)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export' })).toBeEnabled();
  });

  if (!roles.some((role) => role.RoleName === ROLE)) {
    await test.step('create the test role with view on one screen', async () => {
      await page.getByRole('button', { name: 'New role' }).first().click();
      await page.getByRole('textbox', { name: 'Role name' }).fill(ROLE);
      await page.getByRole('textbox', { name: 'Description' }).fill(note);
      await findScreen();
      await permission('View').check();
      await page.getByRole('button', { name: 'Create', exact: true }).click();
      await expect(page.getByText(`“${ROLE}” created`)).toBeVisible();
    });
  }

  await test.step('search finds the role', async () => {
    await searchList(page, 'Search roles', ROLE);
    await expect(page).toHaveURL(/q=ZZT/);
    await expect(row).toHaveCount(1);
  });

  await test.step('edit saves the description and a permission', async () => {
    await openRole();
    await expect(permission('View')).toBeChecked();
    await expect(permission('Edit')).not.toBeChecked();
    await page.getByRole('textbox', { name: 'Description' }).fill(note);
    await permission('Edit').check();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText(`“${ROLE}” saved`)).toBeVisible();
    await expect(row).toContainText(note);
  });

  await test.step('the permission comes back and can be removed again', async () => {
    await openRole();
    await expect(permission('Edit')).toBeChecked();
    await permission('Edit').uncheck();
    await page.getByLabel('Search screens').fill('');
    await expect(page.getByText(/^1 of \d+ screens$/).first()).toBeVisible();
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText(`“${ROLE}” saved`).last()).toBeVisible();
  });

  await test.step('the assign page needs at least one user', async () => {
    await row.getByRole('button', { name: 'Assign users' }).click();
    await expect(page.getByRole('heading', { name: `Assign users to ${ROLE}` })).toBeVisible();
    await page.getByRole('button', { name: 'Assign users', exact: true }).click();
    await expect(page.getByText('Users is required')).toBeVisible();
  });

  await test.step('a name that is taken is refused before saving', async () => {
    await page.goto(`${ROLE_ROOT}/Create`);
    await page.getByRole('textbox', { name: 'Role name' }).fill(ROLE.toUpperCase());
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(page.getByText('Another role already has this name.')).toBeVisible();
  });
});
