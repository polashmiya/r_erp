import { existsSync, readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

const MOCK_LOGIN = { user: 'admin', password: 'Admin@123' };

function localEnv(): Record<string, string> {
  if (!existsSync('.env.local')) return {};
  return Object.fromEntries(
    readFileSync('.env.local', 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.includes('='))
      .map((line) => [
        line.slice(0, line.indexOf('=')).trim(),
        line.slice(line.indexOf('=') + 1).trim(),
      ]),
  );
}

const env = localEnv();
const account = {
  user: process.env.E2E_USER ?? env.E2E_USER,
  password: process.env.E2E_PASSWORD ?? env.E2E_PASSWORD,
};

export const hasAccount = !!account.user && !!account.password;
export const NEEDS_ACCOUNT = 'Set E2E_USER and E2E_PASSWORD in .env.local';

export async function signIn(page: Page, mockUser = MOCK_LOGIN.user) {
  await page.goto('/__legacy/Account/Login');
  await page.locator('input[name=UserLoginId]').fill(account.user ?? '');
  await page.locator('input[name=Password]').fill(account.password ?? '');
  await Promise.all([
    page.waitForURL('**/Home/Index'),
    page.locator('#formAuthentication button[type=submit]').click(),
  ]);

  await page.goto('/Account/Login');
  await page.getByLabel('Email or username').fill(mockUser);
  await page.getByLabel('Password', { exact: true }).fill(MOCK_LOGIN.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page.getByText('Your modules')).toBeVisible();
}

export const testCode = () => `ZZT${Date.now().toString(36).slice(-7).toUpperCase()}`;
