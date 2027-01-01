import type { Page } from '@playwright/test';

const filters = (page: Page) => page.getByRole('region', { name: 'Filters' });

export const filterChip = (page: Page, label: string) =>
  filters(page).getByRole('button', { name: new RegExp(`^${label}`) });

export async function openFilters(page: Page) {
  const show = page.getByRole('button', { name: 'Show filters' });
  await show.or(filters(page)).first().waitFor();
  if (await show.isVisible()) await show.click();
}

export const viewList = (page: Page) =>
  filters(page).getByRole('button', { name: 'View', exact: true }).click();

export async function searchList(page: Page, label: string, text: string) {
  await page.getByLabel(label).fill(text);
  await page.getByLabel(label).press('Enter');
}

export async function chooseFilter(
  page: Page,
  label: string,
  option: { text?: string; find?: string; index?: number } = {},
) {
  await openFilters(page);
  await filterChip(page, label).click();
  const panel = page.getByRole('dialog', { name: label, exact: true });
  if (option.find) await panel.getByLabel(`Find in ${label}`).fill(option.find);
  const options = panel.getByRole('option');
  await (option.text ? options.filter({ hasText: option.text }) : options)
    .nth(option.index ?? 0)
    .click();
  await viewList(page);
}
