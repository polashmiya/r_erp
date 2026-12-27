import { expect, test, type Page } from '@playwright/test';

const PASSWORD = 'Admin@123';

async function signIn(page: Page, login: string, password = PASSWORD) {
  await page.goto('/Account/Login');
  await page.getByLabel('Email or username').fill(login);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
}

test('a wrong password shows the server message on the field', async ({ page }) => {
  await signIn(page, 'admin', 'wrong');
  await expect(page.getByText('Incorrect password. Please try again.')).toBeVisible();
  await expect(page.getByText(/attempts? left/)).toBeVisible();
});

test('admin signs in, switches business unit and signs out', async ({ page }) => {
  await signIn(page, 'admin');
  await expect(page.getByText('Your modules')).toBeVisible();

  await page.getByRole('button', { name: 'Switch business unit' }).click();
  await page.getByText('Green Mart - Gulshan').click();
  await expect(page.getByText('Switched to Green Mart - Gulshan.')).toBeVisible();

  await page.getByRole('button', { name: /account menu/i }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/Account\/Login$/);
});

test('a signed-out visit comes back to the same screen after sign-in', async ({ page }) => {
  await page.goto('/Account/Profile');
  await expect(page).toHaveURL(/returnUrl=%2FAccount%2FProfile/);
  await page.getByLabel('Email or username').fill('admin');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/Account\/Profile$/);
});

test('real data without a real session goes back to the sign-in page', async ({ page }) => {
  await signIn(page, 'admin');
  await expect(page.getByText('Your modules')).toBeVisible();
  await page.goto('/SystemSetup/Department');
  await expect(page).toHaveURL(/\/Account\/Login\?returnUrl=%2FSystemSetup%2FDepartment$/);
});

test('a restricted user cannot open screens outside the menu', async ({ page }) => {
  await signIn(page, 'cashier');
  await expect(page.getByText('Your modules')).toBeVisible();
  await page.goto('/SystemSetup/User/Index');
  await expect(page.getByText('Access denied')).toBeVisible();
});

test('a forced password change sends the user back to sign in', async ({ page }) => {
  await signIn(page, 'newuser');
  await expect(page).toHaveURL(/\/Account\/ChangePassword$/);
  await page.getByLabel('Current password').fill(PASSWORD);
  await page.getByLabel('New password', { exact: true }).fill('N3w#Secure');
  await page.getByLabel('Confirm new password').fill('N3w#Secure');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page).toHaveURL(/\/Account\/Login$/);
  await expect(page.getByText('Password changed successfully. Please login again.')).toBeVisible();
});

test('the backup operator only sees the backup screen', async ({ page }) => {
  await signIn(page, 'backup');
  await expect(page.getByRole('main').getByRole('link', { name: 'Database Backup' })).toBeVisible();
  await page.goto('/SystemSetup/UnitOfMeasurement/Index');
  await expect(page.getByText('Access denied')).toBeVisible();
});
