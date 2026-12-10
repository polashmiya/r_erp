import { Alert, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthHeading } from '@/shared/ui';
import { authApi } from '../api';
import { SECRET_CODE_LENGTH } from '../constants';

export function SecretCodeForm({
  notice,
  onVerified,
}: {
  notice?: string;
  onVerified: () => void;
}) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async ({ code }: { code: string }) => {
    setError(null);
    setLoading(true);
    try {
      await authApi.verifySecretCode(code);
      onVerified();
    } catch {
      setError(t('secretCode.wrong'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeading
        title={t('secretCode.title')}
        lead={t('secretCode.lead', { count: SECRET_CODE_LENGTH })}
      />
      <Form
        layout="vertical"
        requiredMark={false}
        onFinish={submit}
        className="erp-form erp-auth__form"
      >
        {(error ?? notice) && (
          <Alert
            type={error ? 'error' : 'info'}
            showIcon
            title={error ?? notice}
            className="erp-auth__alert"
          />
        )}
        <Form.Item
          name="code"
          label={t('secretCode.label')}
          rules={[
            {
              required: true,
              len: SECRET_CODE_LENGTH,
              message: t('secretCode.required', { count: SECRET_CODE_LENGTH }),
            },
          ]}
        >
          <Input.OTP length={SECRET_CODE_LENGTH} size="large" autoFocus />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
          className="erp-auth__submit"
        >
          {t('secretCode.submit')}
        </Button>
      </Form>
    </>
  );
}
