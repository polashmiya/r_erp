import { bypass, http, HttpResponse } from 'msw';
import { ANTIFORGERY_URL } from '@/shared/api/urls';

const LEGACY_PAGE = '/__legacy/Home/Index';
const TOKEN_FIELD = 'input[name="__RequestVerificationToken"]';

export const legacyAntiforgeryHandler = http.get(ANTIFORGERY_URL, async () => {
  const page = await fetch(bypass(new Request(new URL(LEGACY_PAGE, location.origin))));
  const html = new DOMParser().parseFromString(await page.text(), 'text/html');
  const token = html.querySelector<HTMLInputElement>(TOKEN_FIELD)?.value;
  if (!token) return;
  return HttpResponse.json({
    success: true,
    message: '',
    data: { Token: token, HeaderName: 'RequestVerificationToken' },
  });
});
