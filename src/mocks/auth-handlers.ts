import { delay, http, HttpResponse } from 'msw';
import { AUTH_API } from '@/modules/auth/constants';
import { ANTIFORGERY_URL } from '@/shared/api/urls';
import {
  loginOptions,
  MAX_ATTEMPTS,
  MOCK_PASSWORD,
  MOCK_SECRET_CODE,
  mockUsers,
  type MockUser,
} from './data';

const keys = {
  user: 'mock.user',
  pending: 'mock.pending',
  unit: 'mock.unit',
  changed: (login: string) => `mock.changed.${login}`,
  attempts: (login: string) => `mock.attempts.${login}`,
};

export const ok = (data: unknown = null, message = '') =>
  HttpResponse.json({ success: true, message, data });
export const fail = (message: string, data: unknown = null) =>
  HttpResponse.json({ success: false, message, data });
const unauthorized = () => new HttpResponse(null, { status: 401 });

function signedInUser(): MockUser | null {
  const login = sessionStorage.getItem(keys.user);
  return login ? (mockUsers[login] ?? null) : null;
}

function withUnit(user: MockUser) {
  const [accountId, businessUnitId] = (sessionStorage.getItem(keys.unit) ?? '')
    .split('-')
    .map(Number);
  return accountId && businessUnitId
    ? { ...user.me, AccountID: accountId, BusinessUnitID: businessUnitId }
    : user.me;
}

interface LoginBody {
  UserLoginId?: string;
  Password?: string;
}

function checkLogin({ UserLoginId = '', Password = '' }: LoginBody) {
  const login = UserLoginId.trim().toLowerCase();
  if (!login)
    return { error: fail('Please enter your Email or Username.', { ErrorField: 'UserLoginId' }) };
  if (!Password) return { error: fail('Please enter your password.', { ErrorField: 'Password' }) };
  const user = mockUsers[login];
  if (!user) return { error: fail('Wrong Username or Password.', { ErrorField: 'UserLoginId' }) };

  const attempts = Number(sessionStorage.getItem(keys.attempts(login)) ?? 0);
  if (attempts >= MAX_ATTEMPTS) {
    return {
      error: fail(
        'This account is locked after too many failed sign-in attempts. Please contact your administrator.',
      ),
    };
  }
  if (Password !== MOCK_PASSWORD) {
    sessionStorage.setItem(keys.attempts(login), String(attempts + 1));
    return {
      error: fail('Incorrect password. Please try again.', {
        ErrorField: 'Password',
        RemainingAttempts: MAX_ATTEMPTS - attempts - 1,
      }),
    };
  }
  sessionStorage.removeItem(keys.attempts(login));
  const mustChange = !!user.mustChangePassword && !sessionStorage.getItem(keys.changed(login));
  if (mustChange) sessionStorage.setItem(keys.pending, login);
  return { login, mustChange };
}

export const isMockLogin = ({ UserLoginId = '', Password }: LoginBody) =>
  UserLoginId.trim().toLowerCase() in mockUsers && Password === MOCK_PASSWORD;

export const endMockSession = () => sessionStorage.removeItem(keys.user);

export function loginAnswer(login: string, mustChange: boolean) {
  const user = mockUsers[login]!;
  if (!mustChange) sessionStorage.setItem(keys.user, login);
  return ok(
    {
      MustChangePassword: mustChange,
      IsBackupOperator: user.me.IsBackupOperator,
      ErrorField: null,
      RemainingAttempts: null,
      User: mustChange ? null : user.me,
      BusinessUnits: mustChange ? [] : user.scopes,
    },
    'Login successful',
  );
}

export const proposedHandlers = [
  http.get(ANTIFORGERY_URL, () =>
    ok({ Token: `mock-${crypto.randomUUID()}`, HeaderName: 'RequestVerificationToken' }),
  ),

  http.get(AUTH_API.loginOptions, () => ok(loginOptions)),

  http.post(AUTH_API.login, async ({ request }) => {
    await delay();
    const result = checkLogin((await request.json()) as LoginBody);
    return result.error ?? loginAnswer(result.login, result.mustChange);
  }),

  http.get(AUTH_API.me, () => {
    const user = signedInUser();
    return user ? ok(withUnit(user)) : unauthorized();
  }),

  http.get(AUTH_API.menu, async () => {
    await delay();
    const user = signedInUser();
    return user ? ok(user.menu) : unauthorized();
  }),

  http.post(AUTH_API.switchBusinessUnit, async ({ request }) => {
    const user = signedInUser();
    if (!user) return unauthorized();
    const { AccountId, BusinessUnitId } = (await request.json()) as {
      AccountId: number;
      BusinessUnitId: number;
    };
    const allowed = user.scopes.some(
      (s) => s.AccountId === AccountId && s.BusinessUnitId === BusinessUnitId,
    );
    if (!allowed) return new HttpResponse(null, { status: 403 });
    sessionStorage.setItem(keys.unit, `${AccountId}-${BusinessUnitId}`);
    return ok(withUnit(user));
  }),

  http.post(AUTH_API.logout, () => {
    sessionStorage.removeItem(keys.user);
    sessionStorage.removeItem(keys.unit);
    return ok(null, 'You have been logged out successfully.');
  }),

  http.post(AUTH_API.forgotPassword, async () => {
    await delay();
    return ok(null, 'If the email exists in our system, a password reset link has been sent.');
  }),

  http.post(AUTH_API.resetPassword, async ({ request }) => {
    await delay();
    const { Token } = (await request.json()) as { Token?: string };
    return Token === 'expired'
      ? fail('Invalid or expired reset token. Please request a new password reset.')
      : ok(null, 'Your password has been reset.');
  }),
];

export const sessionHandlers = [
  http.get(AUTH_API.scopes, async () => {
    await delay();
    const user = signedInUser();
    return user ? HttpResponse.json(user.scopes) : unauthorized();
  }),

  http.post(AUTH_API.keepAlive, () =>
    signedInUser()
      ? HttpResponse.json({ success: true, timestamp: new Date().toISOString() })
      : unauthorized(),
  ),

  http.post(AUTH_API.changePassword, async ({ request }) => {
    await delay();
    const body = (await request.json()) as {
      CurrentPassword?: string;
      NewPassword?: string;
      ConfirmPassword?: string;
    };
    const pending = sessionStorage.getItem(keys.pending);
    const user = signedInUser();
    if (!pending && !user) {
      return HttpResponse.json(
        { ErrorMessage: 'Your session has expired. Please login again.' },
        { status: 401 },
      );
    }
    if (body.NewPassword !== body.ConfirmPassword) {
      return HttpResponse.json(
        { ErrorMessage: 'New password and confirm password do not match.' },
        { status: 400 },
      );
    }
    if (body.CurrentPassword !== MOCK_PASSWORD) {
      return HttpResponse.json(
        {
          ErrorMessage:
            'Failed to change password. Please verify your current password and ensure the new password meets policy requirements.',
        },
        { status: 400 },
      );
    }
    if (pending) {
      sessionStorage.removeItem(keys.pending);
      sessionStorage.setItem(keys.changed(pending), '1');
      return HttpResponse.json({
        SuccessMessage: 'Password changed successfully. Please login again.',
        RedirectUrl: '/Account/Login',
      });
    }
    return HttpResponse.json({ SuccessMessage: 'Password changed successfully!' });
  }),

  http.post(AUTH_API.verifySecretCode, async ({ request }) => {
    const { Code } = (await request.json()) as { Code?: string };
    return HttpResponse.json(
      Code === MOCK_SECRET_CODE
        ? { Success: true, Message: '', Data: { NoticeType: null } }
        : { Success: false, Message: '', Data: null },
    );
  }),

  http.post(AUTH_API.secretLogin, async ({ request }) => {
    await delay();
    const result = checkLogin((await request.json()) as LoginBody);
    if (result.error) {
      const body = (await result.error.json()) as { message: string; data: unknown };
      return HttpResponse.json({ Success: false, Message: body.message, Data: body.data });
    }
    loginAnswer(result.login, result.mustChange);
    return HttpResponse.json({
      Success: true,
      Message: '',
      Data: { RedirectUrl: result.mustChange ? '/Account/ChangePassword' : '/' },
    });
  }),
];
