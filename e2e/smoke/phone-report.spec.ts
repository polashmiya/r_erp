import { expect as baseExpect, test } from '@playwright/test';
import { PHONE, phoneForm } from '../support/phone';
import { rows } from '../support/report';
import { hasAccount, NEEDS_ACCOUNT, signIn } from '../support/session';

const expect = baseExpect.configure({ timeout: 20_000 });

test.skip(!hasAccount, NEEDS_ACCOUNT);
test.slow();
test.use(PHONE);

test('A report on a phone: the filters in a sheet, dates, months and View', async ({ page }) => {
  const { sheet, sheets, choose } = phoneForm(page);
  const filters = page.getByRole('region', { name: 'Filters' });
  const line = filters.getByRole('button', { name: 'Filters' });
  const date = (name: string) => sheet.getByRole('textbox', { name, exact: true });
  const press = (name: string) => sheet.getByRole('button', { name, exact: true }).click();
  const asked: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/Reports/GetTrialBalance')) asked.push(request.url());
  });

  await signIn(page);
  await page.goto('/Accounts/FinancialStatements?type=trial');

  await test.step('both dates are there in full and stay in order', async () => {
    await line.click();
    await choose('View by', 'Opening and closing');
    await press('Last month');
    const [from, to] = [
      await date('Period from').inputValue(),
      await date('Period to').inputValue(),
    ];
    expect(from).toMatch(/^1 [A-Z][a-z]{2} \d{4}$/);
    await date('Period to').click();
    await press('Previous month');
    await sheet.getByText('15', { exact: true }).click();
    await expect(sheets).toHaveCount(1);
    await expect(date('Period to')).not.toHaveValue(to);
    await expect(date('Period from')).toHaveValue(await date('Period to').inputValue());
  });

  await test.step('nothing is asked before View, then the sheet closes and the rows show', async () => {
    await choose('View by', 'By month');
    await date('Months from').click();
    await sheet.getByText('Jan', { exact: true }).click();
    await expect(date('Months from')).toHaveValue(/^January/);
    expect(asked).toHaveLength(0);
    await press('View');
    await expect(sheets).toHaveCount(0);
    await expect(rows(page).first()).toBeVisible();
    expect(asked).toHaveLength(1);
    await expect(line).toContainText('Jan');
  });

  await test.step('the sheet opens again with the same choices, and Reset clears them', async () => {
    await line.click();
    await expect(date('Months from')).toHaveValue(/^January/);
    await press('Reset');
    await expect(sheet.getByLabel('As of')).toBeVisible();
    await press('Close');
    await expect(page.getByText('Choose the filters and press View')).toBeVisible();
  });
});
