import { bypass, http, HttpResponse } from 'msw';
import { paths } from '@/config/paths';
import { AUTH_API } from '@/modules/auth/constants';
import type { LoginDto } from '@/modules/auth/types';
import { ANTIFORGERY_URL } from '@/shared/api/urls';
import { fail, isMockLogin, loginAnswer, ok } from './auth-handlers';

const LEGACY_PREFIX = '/__legacy';
const TOKEN_NAME = '__RequestVerificationToken';
const REAL_USER = 'admin';

async function openLegacy(path: string, init?: RequestInit) {
  const url = new URL(`${LEGACY_PREFIX}${path}`, location.origin);
  const response = await fetch(bypass(new Request(url, init)));
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  return {
    page,
    redirectedTo: response.redirected ? new URL(response.url).pathname : null,
    token: page.querySelector<HTMLInputElement>(`input[name="${TOKEN_NAME}"]`)?.value,
  };
}

export const legacyHandlers = [
  http.get(ANTIFORGERY_URL, async () => {
    const { token } = await openLegacy('/Home/Index');
    return token ? ok({ Token: token, HeaderName: 'RequestVerificationToken' }) : undefined;
  }),

  http.post(AUTH_API.login, async ({ request }) => {
    const dto = (await request.clone().json()) as LoginDto;
    const { redirectedTo: home, token } = await openLegacy(paths.login);
    if (isMockLogin(dto)) {
      return home
        ? undefined
        : fail('This is the demo account. Sign in with your real account to read real data.', {
            ErrorField: 'UserLoginId',
          });
    }
    if (!token) return HttpResponse.error();

    const { page, redirectedTo } = await openLegacy('/', {
      method: 'POST',
      body: new URLSearchParams({
        UserLoginId: dto.UserLoginId,
        Password: dto.Password,
        RememberMe: String(dto.RememberMe),
        [TOKEN_NAME]: token,
      }),
    });
    if (redirectedTo) return loginAnswer(REAL_USER, redirectedTo === paths.changePassword);

    const message = page.querySelector('.alert-danger')?.textContent?.trim();
    const field = page.querySelector<HTMLInputElement>('input.is-invalid')?.name ?? null;
    return message ? fail(message, { ErrorField: field }) : HttpResponse.error();
  }),
];
