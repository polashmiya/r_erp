import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  clientList,
  ID_SORT,
  MASTER_PAGE_SIZE,
  messageOf,
  type MasterRecord,
} from '@/kits/master-data';
import { useListState, type ListFilters } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  InitialsTile,
  ListPageLayout,
  PAGE_SIZE_ALL,
  PAGE_SIZE_OPTIONS,
  TitleCell,
  type ActionItem,
} from '@/shared/ui';
import { API_DATE_FORMAT, downloadXlsx, formatDate, type CsvColumn } from '@/shared/utils';
import { useRoles } from '../api';
import {
  roleAssignPath,
  roleEditPath,
  USER_ROLE_CREATE,
  USER_ROLE_EXPORT_FILE,
  USER_ROLE_LOCATION,
} from '../constants';
import type { RoleDto } from '../types';

const NO_FILTERS: ListFilters = {};
const SHOW_ALL_COLUMNS: string[] = [];
const PAGE_SIZES = [...PAGE_SIZE_OPTIONS, PAGE_SIZE_ALL];

const updatedAt = (row: RoleDto) => (row.LastUpdatedBy ? row.LastUpdatedDate : null);

const roleRecord: MasterRecord<RoleDto> = {
  id: (row) => row.RoleId,
  name: (row) => row.RoleName,
  isActive: (row) => row.IsActive,
  updatedAt,
  search: (row) => [row.RoleName, row.RoleDescription],
  sort: {
    name: (row) => row.RoleName,
    createdAt: (row) => Date.parse(row.CreatedDate),
  },
};

export function UserRoleListPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(USER_ROLE_LOCATION);
  const roles = useRoles();
  const list = useListState<ListFilters>({
    filters: NO_FILTERS,
    sort: { field: ID_SORT, order: 'desc' },
    pageSize: MASTER_PAGE_SIZE,
  });
  const { search, sort, page, pageSize } = list.query;
  const result = clientList(roles.data ?? [], { search, sort, page, pageSize }, roleRecord);

  const columns: TableColumnsType<RoleDto> = [
    {
      key: 'name',
      title: t('userRole.fieldName'),
      sorter: true,
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.RoleName} index={row.RoleId} />}
          title={<span className="erp-master-name">{row.RoleName}</span>}
        />
      ),
    },
    {
      key: 'description',
      title: t('userRole.fieldDescription'),
      render: (_value, row) =>
        row.RoleDescription && (
          <span className="erp-cell-clip" title={row.RoleDescription}>
            {row.RoleDescription}
          </span>
        ),
    },
    {
      key: 'createdAt',
      title: t('userRole.colCreated'),
      sorter: true,
      render: (_value, row) => formatDate(row.CreatedDate),
    },
    { key: 'createdBy', title: t('userRole.colCreatedBy'), dataIndex: 'CreatedByName' },
    {
      key: 'updatedAt',
      title: t('master.colUpdated'),
      sorter: true,
      render: (_value, row) => formatDate(updatedAt(row)),
    },
    { key: 'updatedBy', title: t('userRole.colUpdatedBy'), dataIndex: 'LastUpdatedByName' },
  ];

  const exportColumns: CsvColumn<RoleDto>[] = [
    { header: t('userRole.fieldName'), value: (row) => row.RoleName },
    { header: t('userRole.fieldDescription'), value: (row) => row.RoleDescription },
    { header: t('userRole.colCreated'), value: (row) => formatDate(row.CreatedDate) },
    { header: t('userRole.colCreatedBy'), value: (row) => row.CreatedByName },
    { header: t('master.colUpdated'), value: (row) => formatDate(updatedAt(row)) },
    { header: t('userRole.colUpdatedBy'), value: (row) => row.LastUpdatedByName },
  ];

  const exportRows = async () => {
    try {
      const file = `${USER_ROLE_EXPORT_FILE}_${dayjs().format(API_DATE_FORMAT)}`;
      await downloadXlsx(file, result.rows, exportColumns);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const newAction: ActionItem = {
    key: 'new',
    label: t('userRole.new'),
    icon: <AppIcon name="plus" />,
    variant: 'primary',
    hidden: !access.create,
    onClick: () => void navigate(USER_ROLE_CREATE),
  };

  return (
    <ListPageLayout<RoleDto, ListFilters, string>
      title={t('userRole.title')}
      subtitle={t('userRole.subtitle')}
      actions={[
        {
          key: 'export',
          label: t('master.export'),
          icon: <AppIcon name="download" />,
          disabled: result.total === 0,
          onClick: exportRows,
        },
        newAction,
      ]}
      state={list}
      search={{
        label: t('userRole.searchLabel'),
        placeholder: t('userRole.searchPlaceholder'),
      }}
      columns={columns}
      defaultHidden={SHOW_ALL_COLUMNS}
      rowActions={
        access.edit
          ? (row) => [
              {
                key: 'assign',
                label: t('userRole.assign'),
                icon: <AppIcon name="team" />,
                onClick: () => void navigate(roleAssignPath(row.RoleId)),
              },
              {
                key: 'edit',
                label: t('master.edit'),
                icon: <AppIcon name="edit" />,
                onClick: () => void navigate(roleEditPath(row.RoleId)),
              },
            ]
          : undefined
      }
      rowHref={(row) => (access.edit ? roleEditPath(row.RoleId) : null)}
      rows={result.pageRows}
      rowKey={(row) => row.RoleId}
      total={result.total}
      loading={roles.isFetching}
      pageSizeOptions={PAGE_SIZES}
      empty={
        roles.isError
          ? {
              title: t('master.loadFailed'),
              description: messageOf(roles.error, t('master.failed')),
              actions: [
                {
                  key: 'retry',
                  label: t('master.retry'),
                  icon: <AppIcon name="reload" />,
                  onClick: () => void roles.refetch(),
                },
              ],
            }
          : {
              title: t('userRole.emptyTitle'),
              description: t('userRole.emptyText'),
              actions: [newAction],
            }
      }
    />
  );
}
