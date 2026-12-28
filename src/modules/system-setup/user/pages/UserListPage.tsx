import { App, type TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  messageOf,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useRoleOptions } from '@/modules/system-setup/user-role/api';
import { useListState, type ListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import { AppIcon, InitialsTile, StatusTag, TitleCell, type RowAction } from '@/shared/ui';
import { formatUtcDateTime, type CsvColumn } from '@/shared/utils';
import { userApi, useSetUserLock } from '../api';
import { LOCKED, USER_CREATE, USER_EXPORT_FILE, USER_LOCATION, userEditPath } from '../constants';
import type { UserRow } from '../types';

type UserFilters = Record<'role' | 'lock', string | null>;

const NO_FILTERS: UserFilters = { role: null, lock: null };

const nameOf = (row: UserRow) => row.full_name?.trim() || row.username;

const userRecord: MasterRecord<UserRow> = {
  id: (row) => row.id,
  name: nameOf,
  isActive: (row) => row.isActive,
};

const editPath = (row: UserRow) => userEditPath(row.id);

export function UserListPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(USER_LOCATION);
  const state = useListState<UserFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const roles = useRoleOptions();
  const setLock = useSetUserLock();

  const list: ListState<UserFilters, StatusView> = {
    ...state,
    setFilter: (key, value) => {
      if (key === 'lock' && value) state.setView('all');
      state.setFilter(key, value);
    },
    setView: (view) => {
      state.setFilter('lock', null);
      state.setView(view);
    },
  };

  const lockText = (row: UserRow) => (row.isLocked ? t('user.locked') : t('user.notLocked'));

  const changeLock = async (row: UserRow) => {
    try {
      await setLock.mutateAsync({ row, isLock: !row.isLocked });
      void message.success(
        t(row.isLocked ? 'user.unlockDone' : 'user.lockDone', { name: nameOf(row) }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const columns: TableColumnsType<UserRow> = [
    {
      key: 'user',
      title: t('user.colUser'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={nameOf(row)} index={row.id} round />}
          title={<span className="erp-master-name">{nameOf(row)}</span>}
          subtitle={row.username}
        />
      ),
    },
    { key: 'email', title: t('user.fieldEmail'), dataIndex: 'email' },
    { key: 'phone', title: t('user.fieldPhone'), dataIndex: 'phoneNumber' },
    { key: 'role', title: t('user.fieldRole'), dataIndex: 'role' },
    {
      key: 'lastLogin',
      title: t('user.colLastLogin'),
      render: (_value, row) => formatUtcDateTime(row.lastLoginDate),
    },
    {
      key: 'lock',
      title: t('user.colLock'),
      isCopy: false,
      render: (_value, row) => row.isLocked && <StatusTag tone="danger">{lockText(row)}</StatusTag>,
    },
  ];

  const exportColumns: CsvColumn<UserRow>[] = [
    { header: t('user.colUser'), value: nameOf },
    { header: t('user.fieldLoginId'), value: (row) => row.username },
    { header: t('user.fieldEmail'), value: (row) => row.email },
    { header: t('user.fieldPhone'), value: (row) => row.phoneNumber },
    { header: t('user.fieldRole'), value: (row) => row.role },
    { header: t('user.colLastLogin'), value: (row) => formatUtcDateTime(row.lastLoginDate) },
    { header: t('user.colLock'), value: lockText },
  ];

  const lockAction = (row: UserRow): RowAction => ({
    key: 'lock',
    label: row.isLocked ? t('user.unlock') : t('user.lock'),
    icon: <AppIcon name={row.isLocked ? 'key' : 'lock'} />,
    hidden: !access.edit,
    confirm: {
      title: t(row.isLocked ? 'user.unlockTitle' : 'user.lockTitle', { name: nameOf(row) }),
      description: t(row.isLocked ? 'user.unlockText' : 'user.lockText'),
      okText: row.isLocked ? t('user.unlock') : t('user.lock'),
      danger: !row.isLocked,
    },
    onClick: () => changeLock(row),
  });

  return (
    <MasterListPage<UserRow, UserFilters>
      location={USER_LOCATION}
      api={userApi}
      record={userRecord}
      list={list}
      title={t('user.title')}
      subtitle={t('user.subtitle')}
      newLabel={t('user.new')}
      search={{ label: t('user.searchLabel'), placeholder: t('user.searchPlaceholder') }}
      filters={[
        {
          key: 'role',
          label: t('user.fieldRole'),
          options: roles.data?.map(({ label }) => ({ value: label, label })),
        },
        {
          key: 'lock',
          label: t('user.colLock'),
          options: [{ value: LOCKED, label: t('user.locked') }],
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={USER_EXPORT_FILE}
      empty={{ title: t('user.emptyTitle'), description: t('user.emptyText') }}
      moreActions={(row) => [lockAction(row)]}
      rowHref={editPath}
      onCreate={() => void navigate(USER_CREATE)}
      onEdit={(row) => void navigate(editPath(row))}
    />
  );
}
