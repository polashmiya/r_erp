import { Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field, TitleCell } from '@/shared/ui';
import { useAssignableUsers } from '../api';
import type { AssignableUserDto, CounterUserDto } from '../types';

export function CounterUsersField({
  saved = [],
  required,
}: {
  saved?: CounterUserDto[];
  required?: boolean;
}) {
  const { t } = useTranslation();
  const users = useAssignableUsers();
  const assignable = users.data ?? [];
  const label = t('posCounter.users');

  const detailOf = (user: CounterUserDto & Partial<AssignableUserDto>) =>
    [
      user.EmployeeID || null,
      user.RoleName,
      user.BranchName,
      user.AssignedCounterCount && t('posCounter.onCounters', { count: user.AssignedCounterCount }),
    ]
      .filter(Boolean)
      .join(' · ');

  const options = [
    ...assignable,
    ...saved.filter((user) => !assignable.some((other) => other.UserID === user.UserID)),
  ].map((user) => ({ value: user.UserID, label: user.UserName, detail: detailOf(user) }));

  return (
    <Field
      name="UserIds"
      label={label}
      extra={t('posCounter.usersHint')}
      rules={required ? [{ required, message: t('posCounter.usersRequired') }] : undefined}
    >
      <Select
        mode="multiple"
        allowClear
        options={options}
        loading={users.isFetching}
        placeholder={t('posCounter.usersPlaceholder')}
        filterOption={(text, option) =>
          `${option?.label} ${option?.detail}`.toLowerCase().includes(text.toLowerCase())
        }
        optionRender={({ data }) => <TitleCell title={data.label} subtitle={data.detail} />}
        notFoundContent={users.error?.message || t('field.noMatches')}
      />
    </Field>
  );
}
