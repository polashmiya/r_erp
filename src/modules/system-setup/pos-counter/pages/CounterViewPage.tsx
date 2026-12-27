import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  InitialsTile,
  StatusTag,
  TitleCell,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatDateTime, initials } from '@/shared/utils';
import { useCounter } from '../api';
import {
  counterCopyPath,
  counterEditPath,
  POS_COUNTER_LOCATION,
  POS_COUNTER_VIEW,
} from '../constants';
import type { CounterUserDto, PosCounterDetailsDto } from '../types';

export function CounterViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(POS_COUNTER_LOCATION);
  const counter = useCounter(id);

  const userColumns: TableColumnsType<CounterUserDto> = [
    {
      key: 'user',
      title: t('posCounter.user'),
      render: (_value, user) => (
        <TitleCell
          leading={<InitialsTile name={user.UserName} index={user.UserID} round />}
          title={user.UserName}
          subtitle={user.EmployeeID > 0 && t('posCounter.employeeId', { id: user.EmployeeID })}
        />
      ),
    },
    { key: 'role', title: t('posCounter.role'), dataIndex: 'RoleName' },
    { key: 'branch', title: t('posCounter.branch'), dataIndex: 'BranchName' },
  ];

  const headerOf = (row: PosCounterDetailsDto): RecordHeaderProps => ({
    icon: initials(row.CounterName),
    title: row.CounterName,
    backTo: POS_COUNTER_LOCATION,
    tags: (
      <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
        {t(row.IsActive ? 'master.active' : 'master.inactive')}
      </StatusTag>
    ),
    meta: [
      { key: 'code', icon: <AppIcon name="tag" />, label: row.CounterCode },
      { key: 'branch', icon: <AppIcon name="shop" />, label: row.BranchName },
    ],
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(counterEditPath(id)),
      },
      {
        key: 'copy',
        label: t('posCounter.copy'),
        icon: <AppIcon name="copy" />,
        hidden: !access.create,
        onClick: () => navigate(counterCopyPath(id)),
      },
    ],
  });

  const sectionsOf = (row: PosCounterDetailsDto) => [
    {
      key: 'details',
      content: (
        <DetailSection title={t('posCounter.sectionDetails')}>
          <DescriptionList
            items={[
              { key: 'branch', label: t('posCounter.branch'), value: row.BranchName },
              { key: 'warehouse', label: t('posCounter.warehouse'), value: row.WarehouseName },
              { key: 'location', label: t('posCounter.location'), value: row.LocationName },
              {
                key: 'message',
                label: t('posCounter.message'),
                value: row.MessageText,
                wide: true,
              },
            ]}
          />
        </DetailSection>
      ),
    },
    {
      key: 'users',
      content: (
        <DetailSection title={t('posCounter.sectionUsers')}>
          <DataTable<CounterUserDto>
            settingsKey={POS_COUNTER_VIEW}
            rowKey="UserID"
            mobileCards
            columns={userColumns}
            dataSource={row.Users}
            empty={{
              title: t('posCounter.noUsers'),
              description: t('posCounter.noUsersText'),
            }}
          />
        </DetailSection>
      ),
    },
    {
      key: 'history',
      content: (
        <DetailSection title={t('posCounter.sectionHistory')}>
          <DescriptionList
            items={[
              {
                key: 'createdAt',
                label: t('posCounter.createdAt'),
                value: formatDateTime(row.CreatedAt),
              },
              { key: 'createdBy', label: t('posCounter.createdBy'), value: row.CreatedByName },
              {
                key: 'updatedAt',
                label: t('master.colUpdated'),
                value: formatDateTime(row.ModifiedAt),
              },
              { key: 'updatedBy', label: t('posCounter.updatedBy'), value: row.ModifiedByName },
            ]}
          />
        </DetailSection>
      ),
    },
  ];

  return (
    <DetailsPageLayout
      loading={counter.isLoading}
      missing={!counter.data}
      missingTitle={counter.error?.message || t('posCounter.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => navigate(POS_COUNTER_LOCATION),
        },
      ]}
      crumbs={counter.data && [counter.data.CounterName]}
      header={counter.data && headerOf(counter.data)}
      tabs={
        counter.data && [
          { key: 'details', label: t('posCounter.title'), sections: sectionsOf(counter.data) },
        ]
      }
    />
  );
}
