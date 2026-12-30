import { expect, test } from '@playwright/test';
import { searchList } from '../support/list';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const PAGE_URL = '/SystemSetup/UserActivity/Index';
const REPORT_URL = '**/Reports/GetUserActivityLogReport?*';
const NO_MATCH = 'ZZT no such activity';

test.skip(!hasAccount, NEEDS_ACCOUNT);

test('User Activity on the real server: list, details, summary and search', async ({ page }) => {
  await signIn(page);
  const answer = page.waitForResponse(REPORT_URL);
  await page.goto(PAGE_URL);
  const report = (await (await answer).json()) as {
    totalRecords: number;
    details: { activityLogID: number; screenName: string }[];
  };
  await expect(page.getByRole('heading', { name: 'User Activity' })).toBeVisible();

  const [first] = report.details;
  if (!first) {
    await expect(page.getByText('No activity yet')).toBeVisible();
    return;
  }

  await page.getByText(first.screenName).first().click();
  await expect(page.getByRole('dialog').getByText(`#${first.activityLogID}`)).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Summary' }).click();
  await expect(page.getByRole('dialog').getByText('Most used screens')).toBeVisible();
  await page.keyboard.press('Escape');

  await searchList(page, 'Search activity', NO_MATCH);
  await expect(page.getByText(first.screenName)).toHaveCount(0);
});
