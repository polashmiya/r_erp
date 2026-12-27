import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { SoftTag } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { counterMessageApi, useCounters } from '../api';
import {
  ALL_BRANCHES,
  COUNTER_MESSAGE_CREATE,
  COUNTER_MESSAGE_EXPORT_FILE,
  COUNTER_MESSAGE_LOCATION,
  counterMessageEditPath,
} from '../constants';
import { counterLabel } from '../counters';
import type { CounterMessageDto } from '../types';

type MessageFilters = Record<'counterId' | 'fromDate' | 'toDate', string | null>;

const NO_FILTERS: MessageFilters = { counterId: null, fromDate: null, toDate: null };

const messageRecord: MasterRecord<CounterMessageDto> = {
  id: (row) => row.MessageID,
  name: (row) => row.MessageCode,
  isActive: (row) => row.isActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

const editPath = (row: CounterMessageDto) => counterMessageEditPath(row.MessageID);

export function CounterMessageListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const list = useListState<MessageFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const counters = useCounters();

  const branchText = (row: CounterMessageDto) =>
    row.BranchID === ALL_BRANCHES ? t('counterMessage.allBranches') : row.BranchName;

  const countersText = (row: CounterMessageDto) => {
    if (!row.AssignedCounterCount) return t('counterMessage.notMapped');
    return row.IsAllCounters
      ? t('counterMessage.allCounters', { count: row.AssignedCounterCount })
      : formatNumber(row.AssignedCounterCount);
  };

  const columns: TableColumnsType<CounterMessageDto> = [
    {
      key: 'message',
      title: t('counterMessage.colMessage'),
      render: (_value, row) => (
        <span className="erp-cell-clip erp-master-name" title={row.MessageText}>
          {row.MessageText}
        </span>
      ),
    },
    {
      key: 'code',
      title: t('counterMessage.colCode'),
      render: (_value, row) => <SoftTag>{row.MessageCode}</SoftTag>,
    },
    {
      key: 'branch',
      title: t('counterMessage.colBranch'),
      render: (_value, row) => branchText(row),
    },
    {
      key: 'counters',
      title: t('counterMessage.colCounters'),
      align: 'end',
      render: (_value, row) => countersText(row),
    },
    {
      key: 'createdAt',
      title: t('counterMessage.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('counterMessage.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<CounterMessageDto>[] = [
    { header: t('counterMessage.colMessage'), value: (row) => row.MessageText },
    { header: t('counterMessage.colCode'), value: (row) => row.MessageCode },
    { header: t('counterMessage.colBranch'), value: branchText },
    { header: t('counterMessage.colCounters'), value: countersText },
    { header: t('counterMessage.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('counterMessage.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <MasterListPage<CounterMessageDto, MessageFilters>
      location={COUNTER_MESSAGE_LOCATION}
      api={counterMessageApi}
      record={messageRecord}
      list={list}
      title={t('counterMessage.title')}
      subtitle={t('counterMessage.subtitle')}
      newLabel={t('counterMessage.new')}
      search={{
        label: t('counterMessage.searchLabel'),
        placeholder: t('counterMessage.searchPlaceholder'),
      }}
      filters={[
        {
          key: 'counterId',
          label: t('counterMessage.filterCounter'),
          options: counters.data?.map((counter) => ({
            value: String(counter.CounterID),
            label: `${counterLabel(counter)} · ${counter.BranchName}`,
          })),
        },
        {
          key: 'fromDate',
          toKey: 'toDate',
          type: 'dateRange',
          label: t('counterMessage.colCreated'),
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={COUNTER_MESSAGE_EXPORT_FILE}
      empty={{ title: t('counterMessage.emptyTitle'), description: t('counterMessage.emptyText') }}
      rowHref={editPath}
      onCreate={() => void navigate(COUNTER_MESSAGE_CREATE)}
      onEdit={(row) => void navigate(editPath(row))}
    />
  );
}
