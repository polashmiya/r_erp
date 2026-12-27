import { App, Form, Select, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import {
  AppIcon,
  DataTable,
  DetailSection,
  Field,
  FieldSection,
  FormPageLayout,
  InitialsTile,
  StatusTag,
  TitleCell,
} from '@/shared/ui';
import { useAssignRole } from '../api';
import { ROLE_MEMBERS_PAGE_SIZE, USER_ROLE_ASSIGN, USER_ROLE_LOCATION } from '../constants';
import type { AssignFormValues, RoleDto, RoleUserDto } from '../types';

const NO_USERS: AssignFormValues = { UserIds: [] };

const nameOf = (user: RoleUserDto) => user.UserName || user.UserFirstName || user.UserLoginId;

export interface AssignUsersFormProps {
  role: RoleDto;
  members: RoleUserDto[];
  users: RoleUserDto[];
}

export function AssignUsersForm({ role, members, users }: AssignUsersFormProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [form] = Form.useForm<AssignFormValues>();
  const [page, setPage] = useState({ page: 1, pageSize: ROLE_MEMBERS_PAGE_SIZE });
  const assign = useAssignRole();
  const label = t('userRole.fieldUsers');

  const options = users
    .filter((user) => user.RoleId !== role.RoleId)
    .map((user) => ({
      value: user.UserId,
      label: `${nameOf(user)} · ${user.RoleName}`,
      detail: `${user.Email} · ${user.UserLoginId}`,
    }));

  const submit = async ({ UserIds }: AssignFormValues) => {
    try {
      await assign.mutateAsync({ RoleId: role.RoleId, RoleName: role.RoleName, UserIds });
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    void message.success(t('userRole.assigned', { count: UserIds.length, name: role.RoleName }));
    form.resetFields();
  };

  const columns: TableColumnsType<RoleUserDto> = [
    {
      key: 'user',
      title: t('userRole.colUser'),
      render: (_value, user) => (
        <TitleCell
          leading={<InitialsTile name={nameOf(user)} index={user.UserId} round />}
          title={nameOf(user)}
          subtitle={user.UserLoginId}
        />
      ),
    },
    { key: 'email', title: t('userRole.colEmail'), dataIndex: 'Email' },
    {
      key: 'status',
      title: t('master.colStatus'),
      isCopy: false,
      render: (_value, user) => (
        <StatusTag tone={user.IsActive ? 'success' : 'neutral'} dot>
          {user.IsActive ? t('master.active') : t('master.inactive')}
        </StatusTag>
      ),
    },
  ];

  const start = (page.page - 1) * page.pageSize;
  const title = t('userRole.assignTitle', { name: role.RoleName });

  return (
    <FormPageLayout<AssignFormValues>
      form={form}
      initialValues={NO_USERS}
      title={title}
      crumbs={[title]}
      subTitle={t('userRole.assignSubtitle')}
      backTo={USER_ROLE_LOCATION}
      cancelTo={USER_ROLE_LOCATION}
      saving={assign.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'assign',
          label: t('userRole.assign'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
        },
      ]}
      sections={[
        {
          key: 'add',
          content: (
            <FieldSection title={t('userRole.sectionAdd')} columns={1}>
              <Field
                name="UserIds"
                label={label}
                extra={t('userRole.usersHint')}
                rules={[{ required: true, message: t('field.required', { label }) }]}
              >
                <Select
                  mode="multiple"
                  allowClear
                  placeholder={t('userRole.usersPlaceholder')}
                  options={options}
                  filterOption={(text, option) =>
                    `${option?.label} ${option?.detail}`.toLowerCase().includes(text.toLowerCase())
                  }
                  optionRender={({ data }) => (
                    <TitleCell title={data.label} subtitle={data.detail} />
                  )}
                  notFoundContent={t('field.noMatches')}
                />
              </Field>
            </FieldSection>
          ),
        },
        {
          key: 'members',
          content: (
            <DetailSection title={t('userRole.sectionMembers')}>
              <DataTable<RoleUserDto>
                settingsKey={USER_ROLE_ASSIGN}
                rowKey="UserId"
                mobileCards
                columns={columns}
                dataSource={members.slice(start, start + page.pageSize)}
                empty={{ title: t('userRole.noMembers') }}
                pagination={{
                  ...page,
                  total: members.length,
                  onChange: (next, pageSize) => setPage({ page: next, pageSize }),
                }}
              />
            </DetailSection>
          ),
        },
      ]}
    />
  );
}
