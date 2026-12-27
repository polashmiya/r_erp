import { existsSync, readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

export const MOCK_PASSWORD = 'Admin@123';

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

export async function submitLogin(page: Page, login = account.user, password = account.password) {
  await page.getByLabel('Email or username').fill(login ?? '');
  await page.getByLabel('Password', { exact: true }).fill(password ?? '');
  await page.getByRole('button', { name: /sign in/i }).click();
}

export async function signIn(page: Page, mockUser?: string) {
  await page.goto('/Account/Login');
  await submitLogin(page);
  await expect(page.getByText('Your modules')).toBeVisible({ timeout: 20_000 });
  if (!mockUser) return;

  await page.getByRole('button', { name: /account menu/i }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await submitLogin(page, mockUser, MOCK_PASSWORD);
  await expect(page.getByText('Your modules')).toBeVisible();
}

export const testCode = () => `ZZT${Date.now().toString(36).slice(-7).toUpperCase()}`;
