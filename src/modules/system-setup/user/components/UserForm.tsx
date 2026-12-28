import { App, Form } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useRoleOptions } from '@/modules/system-setup/user-role/api';
import { useGoBack } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DescriptionList,
  DetailSection,
  Field,
  FormPageLayout,
  SwitchList,
} from '@/shared/ui';
import { formatUtcDateTime } from '@/shared/utils';
import { fieldErrors, newLoginId, useSaveUser } from '../api';
import { USER_LOCATION } from '../constants';
import { EMPTY_SCOPE, scopeProblem, toScopeValue, type ScopeValue } from '../scope';
import type { ScopeTreeDto, UserDetailsDto, UserFormValues } from '../types';
import { AccessScopePicker } from './AccessScopePicker';
import { ProfileFields, SignInFields } from './ProfileFields';
import { ResetPassword } from './ResetPassword';
import { ScopeHistory } from './ScopeHistory';

const toFormValues = (tree: ScopeTreeDto, row?: UserDetailsDto): UserFormValues => ({
  UserLoginId: row?.UserLoginId ?? newLoginId(),
  UserFirstName: row?.UserFirstName ?? '',
  UserLastName: row?.UserLastName ?? '',
  Email: row?.Email ?? '',
  PhoneNumber: row?.PhoneNumber ?? '',
  RoleId: row?.RoleId || undefined,
  ConfirmPassword: '',
  ExpiryDate: row?.ExpiryDate ?? null,
  MustChangePassword: false,
  IsActive: row?.IsActive ?? true,
  IsLocked: row?.IsLocked ?? false,
  scope: row ? toScopeValue(tree, row) : EMPTY_SCOPE,
});

export function UserForm({ row, tree }: { row?: UserDetailsDto; tree: ScopeTreeDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(USER_LOCATION);
  const goBack = useGoBack(USER_LOCATION);
  const [form] = Form.useForm<UserFormValues>();
  const roles = useRoleOptions();
  const save = useSaveUser();
  const initialValues = useMemo(() => toFormValues(tree, row), [tree, row]);
  const title = row
    ? t('user.editTitle', { name: row.UserName || row.UserLoginId })
    : t('user.createTitle');

  const checkScope = (_rule: unknown, scope: ScopeValue) => {
    const problem = scopeProblem(tree, scope, !row?.AccessScopes.length);
    return problem
      ? Promise.reject(new Error(t(`user.problem.${problem.key}`, { name: problem.name })))
      : Promise.resolve();
  };

  const submit = async (values: UserFormValues) => {
    const roleName =
      roles.data?.find((role) => role.value === values.RoleId)?.label ?? row?.RoleName ?? '';
    try {
      await save.mutateAsync({ row, values, roleName, tree });
    } catch (error) {
      const errors = fieldErrors(error);
      form.setFields(errors.map((item) => ({ ...item, name: item.name as keyof UserFormValues })));
      void message.error(messageOf(error, errors[0]?.errors[0] ?? t('master.failed')));
      throw error;
    }
    void message.success(
      t(row ? 'master.updated' : 'master.created', {
        name: `${values.UserFirstName} ${values.UserLastName}`.trim(),
      }),
    );
    goBack();
  };

  return (
    <FormPageLayout<UserFormValues>
      form={form}
      initialValues={initialValues}
      title={title}
      crumbs={[title]}
      subTitle={row ? row.UserLoginId : t('user.createSubtitle')}
      backTo={USER_LOCATION}
      cancelTo={USER_LOCATION}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: row ? t('master.save') : t('master.create'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: row ? !access.edit : !access.create,
        },
      ]}
      sections={[
        { key: 'profile', content: <ProfileFields row={row} /> },
        { key: 'sign-in', content: <SignInFields row={row} /> },
        {
          key: 'scope',
          content: (
            <DetailSection title={t('user.sectionScope')} description={t('user.scopeHint')}>
              <Field name="scope" rules={[{ validator: checkScope }]} validateTrigger={[]}>
                <AccessScopePicker tree={tree} />
              </Field>
            </DetailSection>
          ),
        },
        ...(row ? [{ key: 'history', content: <ScopeHistory userId={row.UserId} /> }] : []),
      ]}
      aside={
        row && [
          {
            key: 'account',
            content: (
              <DetailSection
                title={t('user.sectionAccount')}
                extra={<ResetPassword userId={row.UserId} name={row.UserName || row.UserLoginId} />}
              >
                <SwitchList
                  options={[
                    { name: 'IsActive', label: t('master.active') },
                    { name: 'IsLocked', label: t('user.locked') },
                    { name: 'MustChangePassword', label: t('user.fieldMustChange') },
                  ]}
                />
                <DescriptionList
                  columns={1}
                  items={[
                    {
                      key: 'lastLogin',
                      label: t('user.colLastLogin'),
                      value: row.LastLoginDate && formatUtcDateTime(row.LastLoginDate),
                    },
                    {
                      key: 'passwordChanged',
                      label: t('user.passwordChanged'),
                      value:
                        row.LastPasswordChangedDate &&
                        formatUtcDateTime(row.LastPasswordChangedDate),
                    },
                  ]}
                />
              </DetailSection>
            ),
          },
        ]
      }
    />
  );
}
