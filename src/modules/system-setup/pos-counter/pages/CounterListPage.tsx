import { App, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toFilterOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  messageOf,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useBranchOptions, useWarehouseOptions } from '@/modules/system-setup/location/api';
import { useListState, type ListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import { AppIcon, InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, type CsvColumn } from '@/shared/utils';
import { counterApi, useCounterOptions, useLoadCounter } from '../api';
import { AssignUsersModal } from '../components/AssignUsersModal';
import {
  counterEditPath,
  counterViewPath,
  POS_COUNTER_CREATE,
  POS_COUNTER_EXPORT_FILE,
  POS_COUNTER_LOCATION,
} from '../constants';
import { userNamesOf } from '../request';
import type { PosCounterDetailsDto, PosCounterRowDto } from '../types';

type CounterFilters = Record<'counterIds' | 'branchIds' | 'warehouseIds', string | null>;

const NO_FILTERS: CounterFilters = { counterIds: null, branchIds: null, warehouseIds: null };

const counterRecord: MasterRecord<PosCounterRowDto> = {
  id: (row) => row.CounterID,
  name: (row) => row.CounterName,
  isActive: (row) => row.IsActive,
};

const viewPath = (row: PosCounterRowDto) => counterViewPath(row.CounterID);

export function CounterListPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const access = usePermission(POS_COUNTER_LOCATION);
  const state = useListState<CounterFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const list: ListState<CounterFilters, StatusView> = {
    ...state,
    setFilter: (key, value) => {
      if (key === 'branchIds') state.setFilter('warehouseIds', null);
      state.setFilter(key, value);
    },
  };
  const branchId = Number(list.filters.branchIds) || undefined;
  const counters = useCounterOptions();
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const loadCounter = useLoadCounter();
  const [assigning, setAssigning] = useState<PosCounterDetailsDto>();
  const [assignOpen, setAssignOpen] = useState(false);

  const openAssign = async (row: PosCounterRowDto) => {
    try {
      setAssigning(await loadCounter(row.CounterID));
      setAssignOpen(true);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const columns: TableColumnsType<PosCounterRowDto> = [
    {
      key: 'name',
      title: t('posCounter.name'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.CounterName} index={row.CounterID} />}
          title={<span className="erp-master-name">{row.CounterName}</span>}
        />
      ),
    },
    {
      key: 'code',
      title: t('posCounter.code'),
      render: (_value, row) => <SoftTag>{row.CounterCode}</SoftTag>,
    },
    { key: 'branch', title: t('posCounter.branch'), dataIndex: 'BranchName' },
    { key: 'warehouse', title: t('posCounter.warehouse'), dataIndex: 'WarehouseName' },
    { key: 'location', title: t('posCounter.location'), dataIndex: 'LocationName' },
    {
      key: 'users',
      title: t('posCounter.users'),
      render: (_value, row) =>
        row.UserCount > 0 && (
          <TitleCell
            title={t('posCounter.userCount', { count: row.UserCount })}
            subtitle={
              <span className="erp-cell-clip" title={userNamesOf(row)}>
                {userNamesOf(row)}
              </span>
            }
          />
        ),
    },
    {
      key: 'createdAt',
      title: t('posCounter.createdAt'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('posCounter.createdBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<PosCounterRowDto>[] = [
    { header: t('posCounter.code'), value: (row) => row.CounterCode },
    { header: t('posCounter.name'), value: (row) => row.CounterName },
    { header: t('posCounter.branch'), value: (row) => row.BranchName },
    { header: t('posCounter.warehouse'), value: (row) => row.WarehouseName },
    { header: t('posCounter.location'), value: (row) => row.LocationName },
    { header: t('posCounter.usersTotal'), value: (row) => row.UserCount },
    { header: t('posCounter.users'), value: userNamesOf },
    { header: t('posCounter.message'), value: (row) => row.MessageText },
    { header: t('posCounter.createdAt'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('posCounter.createdBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<PosCounterRowDto, CounterFilters>
        location={POS_COUNTER_LOCATION}
        api={counterApi}
        record={counterRecord}
        list={list}
        title={t('posCounter.title')}
        subtitle={t('posCounter.subtitle')}
        newLabel={t('posCounter.new')}
        search={{
          label: t('posCounter.searchLabel'),
          placeholder: t('posCounter.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'counterIds',
            label: t('posCounter.counter'),
            options: toFilterOptions(counters.data),
          },
          {
            key: 'branchIds',
            label: t('posCounter.branch'),
            options: toFilterOptions(branches.data),
          },
          ...(branchId
            ? [
                {
                  key: 'warehouseIds' as const,
                  label: t('posCounter.warehouse'),
                  options: toFilterOptions(warehouses.data),
                },
              ]
            : []),
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={POS_COUNTER_EXPORT_FILE}
        empty={{ title: t('posCounter.emptyTitle'), description: t('posCounter.emptyText') }}
        rowHref={viewPath}
        moreActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => void navigate(viewPath(row)),
          },
          {
            key: 'assign',
            label: t('posCounter.assign'),
            icon: <AppIcon name="team" />,
            hidden: !access.edit,
            onClick: () => openAssign(row),
          },
        ]}
        onCreate={() => void navigate(POS_COUNTER_CREATE)}
        onEdit={(row) => void navigate(counterEditPath(row.CounterID))}
      />
      {assigning && (
        <AssignUsersModal
          open={assignOpen}
          counter={assigning}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </>
  );
}
