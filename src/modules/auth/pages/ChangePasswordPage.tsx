import { App, Form } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLoaderData, useLocation, useNavigate } from 'react-router';
import { paths } from '@/config/paths';
import { toApiError } from '@/shared/api';
import { AuthHeading, ChangePasswordForm, type ChangePasswordValues } from '@/shared/ui';
import { authApi } from '../api';
import { AuthLayout } from '../components/AuthLayout';
import { clearSession } from '../session';

export function ChangePasswordPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const { signedIn } = useLoaderData<{ signedIn: boolean }>();
  const [form] = Form.useForm<ChangePasswordValues>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const forced = !signedIn && (location.state as { forced?: boolean } | null)?.forced === true;

  if (!signedIn && !forced) return <Navigate to={paths.login} replace />;

  const submit = async (values: ChangePasswordValues) => {
    setError(null);
    setLoading(true);
    try {
      const result = await authApi.changePassword({
        CurrentPassword: values.currentPassword,
        NewPassword: values.newPassword,
        ConfirmPassword: values.confirmPassword,
      });
      if (forced || result.RedirectUrl) {
        clearSession();
        navigate(paths.login, {
          replace: true,
          state: { notice: result.SuccessMessage || t('changePassword.done') },
        });
        return;
      }
      void message.success(result.SuccessMessage || t('auth.passwordChanged'));
      navigate(-1);
    } catch (caught) {
      const failure = toApiError(caught);
      if (forced && failure.status === 401) {
        navigate(paths.login, { replace: true, state: { notice: failure.message } });
        return;
      }
      setError(failure.message || t('auth.changePasswordFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeading
        title={t('auth.changePasswordTitle')}
        lead={forced ? t('auth.changePasswordForced') : t('auth.changePasswordLead')}
      />
      <ChangePasswordForm
        form={form}
        onSubmit={submit}
        loading={loading}
        error={error}
        onCancel={() => (forced ? navigate(paths.login) : navigate(-1))}
      />
    </AuthLayout>
  );
}
