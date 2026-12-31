import { App, Form, Input } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { usePermission, type MenuModuleDto } from '@/shared/session';
import { AppIcon, DetailSection, Field, FieldSection, FormPageLayout } from '@/shared/ui';
import { useRoles, useSaveRole } from '../api';
import { ROLE_NAME_MAX_LENGTH, USER_ROLE_LOCATION } from '../constants';
import { toGrants } from '../permissions';
import type { RoleDto, RoleFormValues } from '../types';
import { PermissionMatrix } from './PermissionMatrix';

export function RoleForm({ row, modules }: { row?: RoleDto; modules: MenuModuleDto[] }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(USER_ROLE_LOCATION);
  const goBack = useGoBack(USER_ROLE_LOCATION);
  const [form] = Form.useForm<RoleFormValues>();
  const roles = useRoles();
  const save = useSaveRole();
  const nameLabel = t('userRole.fieldName');
  const title = row ? t('userRole.editTitle', { name: row.RoleName }) : t('userRole.createTitle');

  const initialValues = useMemo<RoleFormValues>(
    () => ({
      RoleName: row?.RoleName ?? '',
      RoleDescription: row?.RoleDescription ?? '',
      grants: toGrants(modules),
    }),
    [row, modules],
  );

  const isTaken = (name: string) =>
    !!roles.data?.some(
      (role) =>
        role.RoleId !== row?.RoleId && role.RoleName.toLowerCase() === name.trim().toLowerCase(),
    );

  const submit = async (values: RoleFormValues) => {
    try {
      await save.mutateAsync({ row, values, modules });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    void message.success(t(row ? 'master.updated' : 'master.created', { name: values.RoleName }));
    goBack();
  };

  return (
    <FormPageLayout<RoleFormValues>
      form={form}
      initialValues={initialValues}
      title={title}
      crumbs={[title]}
      subTitle={t('userRole.formSubtitle')}
      backTo={USER_ROLE_LOCATION}
      cancelTo={USER_ROLE_LOCATION}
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
        {
          key: 'role',
          content: (
            <FieldSection title={t('userRole.sectionRole')} columns={2}>
              <Field
                name="RoleName"
                label={nameLabel}
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: t('field.required', { label: nameLabel }),
                  },
                  {
                    validator: (_rule, name: string) =>
                      isTaken(name)
                        ? Promise.reject(new Error(t('userRole.nameTaken')))
                        : Promise.resolve(),
                  },
                ]}
              >
                <Input
                  placeholder={t('userRole.namePlaceholder')}
                  maxLength={ROLE_NAME_MAX_LENGTH}
                  autoFocus
                />
              </Field>
              <Field wide name="RoleDescription" label={t('userRole.fieldDescription')}>
                <Input placeholder={t('userRole.descriptionPlaceholder')} />
              </Field>
            </FieldSection>
          ),
        },
        {
          key: 'permissions',
          content: (
            <DetailSection
              title={t('userRole.sectionPermissions')}
              description={t('userRole.permissionsHint')}
            >
              <Field name="grants" noStyle>
                <PermissionMatrix modules={modules} />
              </Field>
            </DetailSection>
          ),
        },
      ]}
    />
  );
}
