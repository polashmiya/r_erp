import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent } from '@/kits/lookups';
import { useRoleOptions } from '@/modules/system-setup/user-role/api';
import { Field, FieldInput, FieldSection, NewPasswordFields } from '@/shared/ui';
import { EMAIL_PATTERN, LOGIN_ID_PATTERN, USER_MAX_LENGTH } from '../constants';
import type { UserDetailsDto } from '../types';

export function ProfileFields({ row }: { row?: UserDetailsDto }) {
  const { t } = useTranslation();
  const required = (label: string) => ({
    required: true,
    whitespace: true,
    message: t('field.required', { label }),
  });

  return (
    <FieldSection title={t('user.sectionProfile')} columns={2}>
      <Field
        name="UserFirstName"
        label={t('user.fieldFirstName')}
        rules={[required(t('user.fieldFirstName'))]}
      >
        <Input maxLength={USER_MAX_LENGTH.firstName} autoFocus />
      </Field>
      <Field name="UserLastName" label={t('user.fieldLastName')}>
        <Input />
      </Field>
      <Field
        wide
        name="Email"
        label={t('user.fieldEmail')}
        extra={!row && t('user.emailHint')}
        rules={[
          required(t('user.fieldEmail')),
          {
            validator: (_rule, email: string) =>
              !email || email === row?.Email || EMAIL_PATTERN.test(email.trim())
                ? Promise.resolve()
                : Promise.reject(new Error(t('user.emailInvalid'))),
          },
        ]}
      >
        <Input inputMode="email" maxLength={USER_MAX_LENGTH.email} />
      </Field>
      <Field
        name="PhoneNumber"
        label={t('user.fieldPhone')}
        rules={[required(t('user.fieldPhone'))]}
      >
        <Input inputMode="tel" />
      </Field>
    </FieldSection>
  );
}

export function SignInFields({ row }: { row?: UserDetailsDto }) {
  const { t } = useTranslation();
  const roles = useRoleOptions();
  const required = (label: string) => ({ required: true, message: t('field.required', { label }) });

  return (
    <FieldSection title={t('user.sectionSignIn')} columns={2}>
      <Field
        wide
        name="UserLoginId"
        label={t('user.fieldLoginId')}
        rules={[
          required(t('user.fieldLoginId')),
          {
            validator: (_rule, loginId: string) =>
              !loginId || loginId === row?.UserLoginId || LOGIN_ID_PATTERN.test(loginId.trim())
                ? Promise.resolve()
                : Promise.reject(new Error(t('user.loginIdInvalid'))),
          },
        ]}
      >
        <Input maxLength={USER_MAX_LENGTH.loginId} autoComplete="off" />
      </Field>
      <Field name="RoleId" label={t('user.fieldRole')} rules={[required(t('user.fieldRole'))]}>
        <OptionSelect
          source={{
            ...roles,
            data: withCurrent(roles.data, row && { value: row.RoleId, label: row.RoleName }),
          }}
        />
      </Field>
      {!row && <NewPasswordFields name="ConfirmPassword" label={t('user.fieldPassword')} />}
      <Field
        name="ExpiryDate"
        label={t('user.fieldExpiry')}
        extra={row?.ExpiryDate ? t('user.expiryKeepHint') : t('user.expiryHint')}
        rules={row?.ExpiryDate ? [required(t('user.fieldExpiry'))] : undefined}
      >
        <FieldInput dataType="date" />
      </Field>
    </FieldSection>
  );
}
