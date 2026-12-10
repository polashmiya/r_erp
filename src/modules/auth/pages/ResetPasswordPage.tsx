import { Alert, Button, Form, Result } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { paths } from '@/config/paths';
import { toApiError } from '@/shared/api';
import { AuthHeading, NewPasswordFields } from '@/shared/ui';
import { authApi } from '../api';
import { AuthLayout } from '../components/AuthLayout';

interface ResetValues {
  newPassword: string;
  confirmPassword: string;
}

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <AuthLayout>
        <Result
          status="warning"
          title={t('reset.noTokenTitle')}
          subTitle={t('reset.noTokenLead')}
          extra={
            <Button type="primary" onClick={() => navigate(paths.forgotPassword)}>
              {t('reset.requestNew')}
            </Button>
          }
        />
      </AuthLayout>
    );
  }

  const submit = async (values: ResetValues) => {
    setError(null);
    setLoading(true);
    try {
      await authApi.resetPassword({
        Token: token,
        NewPassword: values.newPassword,
        ConfirmPassword: values.confirmPassword,
      });
      navigate(paths.login, { replace: true, state: { notice: t('reset.done') } });
    } catch (caught) {
      setError(toApiError(caught).message || t('auth.resetFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeading title={t('reset.title')} lead={t('reset.lead')} />
      <Form<ResetValues>
        layout="vertical"
        requiredMark={false}
        onFinish={submit}
        className="erp-form erp-auth__form"
        disabled={loading}
      >
        {error && <Alert type="error" showIcon title={error} className="erp-auth__alert" />}
        <NewPasswordFields size="large" />
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
          className="erp-auth__submit"
        >
          {t('reset.submit')}
        </Button>
        <Button type="link" block onClick={() => navigate(paths.login)}>
          {t('auth.backToSignIn')}
        </Button>
      </Form>
    </AuthLayout>
  );
}
