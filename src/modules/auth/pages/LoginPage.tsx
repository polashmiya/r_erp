import { Alert, Form } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { appConfig } from '@/config/app.config';
import { env } from '@/config/env';
import { paths, safeReturnUrl } from '@/config/paths';
import { toApiError, type FieldErrorData } from '@/shared/api';
import {
  AuthHeading,
  FullPageLoader,
  SignInForm,
  useGreeting,
  type SignInValues,
} from '@/shared/ui';
import { authApi, useLoginOptions } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { SecretCodeForm } from '../components/SecretCodeForm';
import { LOGIN_FIELDS } from '../constants';
import { startSession } from '../session';
import type { LoginDto } from '../types';

const isChangePasswordUrl = (url?: string) =>
  url?.toLowerCase().startsWith(paths.changePassword.toLowerCase()) ?? false;

export function LoginPage() {
  const { t } = useTranslation();
  const greeting = useGreeting();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const options = useLoginOptions();
  const [form] = Form.useForm<SignInValues>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [codeVerified, setCodeVerified] = useState(false);
  const [codeNotice, setCodeNotice] = useState<string>();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const returnUrl = safeReturnUrl(params.get('returnUrl'));
  const secretMode = options.data?.SecretLoginEnabled ?? false;
  const app = options.data?.DisplayName || appConfig.name;

  const goToForcedChange = () =>
    navigate(paths.changePassword, { replace: true, state: { forced: true } });

  const signIn = async (dto: LoginDto) => {
    if (secretMode) {
      const result = await authApi.secretLogin(dto);
      return isChangePasswordUrl(result?.RedirectUrl);
    }
    const result = await authApi.login(dto);
    return result.MustChangePassword;
  };

  const submit = async (values: SignInValues) => {
    setError(null);
    setLoading(true);
    try {
      const mustChange = await signIn({
        UserLoginId: values.login.trim(),
        Password: values.password,
        RememberMe: values.remember ?? false,
      });
      if (mustChange) return goToForcedChange();
      await startSession();
      navigate(returnUrl, { replace: true });
    } catch (caught) {
      const failure = toApiError(caught);
      const data = failure.data as (FieldErrorData & { Restart?: boolean }) | null;
      if (data?.Restart) {
        setCodeNotice(t('secretCode.restart'));
        setCodeVerified(false);
        return;
      }
      const field = failure.field ? LOGIN_FIELDS[failure.field] : undefined;
      const message =
        failure.status === 0
          ? t('auth.serverUnreachable')
          : failure.message || t('auth.unexpected');
      if (field) form.setFields([{ name: field, errors: [message] }]);
      else setError(message);
      if (data?.RemainingAttempts != null)
        setError(t('login.remaining', { count: data.RemainingAttempts }));
    } finally {
      setLoading(false);
    }
  };

  if (options.isPending) return <FullPageLoader />;

  return (
    <AuthLayout>
      {secretMode && !codeVerified ? (
        <SecretCodeForm notice={codeNotice} onVerified={() => setCodeVerified(true)} />
      ) : (
        <>
          <AuthHeading
            eyebrow={greeting}
            title={t('login.welcome')}
            lead={t('login.lead', { app })}
          />
          {notice && <Alert type="success" showIcon title={notice} className="erp-auth__alert" />}
          <SignInForm
            form={form}
            onSubmit={submit}
            error={error}
            loading={loading}
            demo={env.demoAccount}
            allowUsername
            showRemember
            onForgotPassword={() => navigate(paths.forgotPassword)}
            footer={t('login.askAdmin')}
          />
        </>
      )}
    </AuthLayout>
  );
}
