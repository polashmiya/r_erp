import type { Page } from '@playwright/test';

export const fieldError = (page: Page, text: string | RegExp) =>
  page.locator('.ant-form-item-explain-error').filter({ hasText: text });
