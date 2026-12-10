import { Alert, Button, Form, Input, Result } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/config/paths';
import { toApiError } from '@/shared/api';
import { AppIcon, AuthHeading } from '@/shared/ui';
import { authApi } from '../api';
import { AuthLayout } from '../components/AuthLayout';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async ({ email }: { email: string }) => {
    setError(null);
    setLoading(true);
    try {
      await authApi.forgotPassword({ Email: email.trim() });
      setSent(true);
    } catch (caught) {
      setError(toApiError(caught).message || t('auth.resetFailed'));
    } finally {
      setLoading(false);
    }
  };

  const back = (
    <Button type="link" block onClick={() => navigate(paths.login)}>
      {t('auth.backToSignIn')}
    </Button>
  );

  if (sent) {
    return (
      <AuthLayout>
        <Result
          status="success"
          icon={<AppIcon name="mail" className="erp-auth__done-icon" />}
          title={t('forgot.sentTitle')}
          subTitle={t('forgot.sentLead')}
          extra={back}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthHeading title={t('forgot.title')} lead={t('forgot.lead')} />
      <Form
        layout="vertical"
        requiredMark={false}
        onFinish={submit}
        className="erp-form erp-auth__form"
        disabled={loading}
      >
        {error && <Alert type="error" showIcon title={error} className="erp-auth__alert" />}
        <Form.Item
          name="email"
          label={t('forgot.email')}
          rules={[
            { required: true, message: t('forgot.emailRequired') },
            { type: 'email', message: t('forgot.emailInvalid') },
          ]}
        >
          <Input size="large" prefix={<AppIcon name="mail" />} autoComplete="email" autoFocus />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
          className="erp-auth__submit"
        >
          {t('forgot.submit')}
        </Button>
        {back}
      </Form>
    </AuthLayout>
  );
}
