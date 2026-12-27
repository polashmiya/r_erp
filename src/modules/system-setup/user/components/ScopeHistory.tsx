import type { TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { DataTable, DetailSection, StatusTag } from '@/shared/ui';
import { formatDateTime, formatNumber } from '@/shared/utils';
import { useScopeHistory } from '../api';
import { SCOPE_HISTORY_PAGE_SIZE, SCOPE_HISTORY_TABLE } from '../constants';
import { SCOPE_MODE, type ScopeMode } from '../scope';
import type { ScopeHistoryDto } from '../types';

export function ScopeHistory({ userId }: { userId: number }) {
  const { t } = useTranslation();
  const history = useScopeHistory(userId);
  const [page, setPage] = useState({ page: 1, pageSize: SCOPE_HISTORY_PAGE_SIZE });
  const rows = history.data ?? [];
  const start = (page.page - 1) * page.pageSize;

  const modeText = (mode: ScopeMode, count: number) => {
    if (mode === SCOPE_MODE.allFuture) return t('user.modeAllFuture');
    if (mode === SCOPE_MODE.allCurrent) return t('user.modeAllCurrent');
    return formatNumber(count);
  };

  const columns: TableColumnsType<ScopeHistoryDto> = [
    {
      key: 'granted',
      title: t('user.colGranted'),
      render: (_value, row) => formatDateTime(row.GrantedAt),
    },
    { key: 'grantedBy', title: t('user.colGrantedBy'), dataIndex: 'GrantedBy' },
    {
      key: 'businessUnits',
      title: t('user.level.businessUnit'),
      render: (_value, row) => modeText(row.BusinessUnitMode, row.BusinessUnitCount),
    },
    {
      key: 'branches',
      title: t('user.level.branch'),
      render: (_value, row) => modeText(row.BranchMode, row.BranchCount),
    },
    {
      key: 'warehouses',
      title: t('user.level.warehouse'),
      render: (_value, row) => modeText(row.WarehouseMode, row.WarehouseCount),
    },
    {
      key: 'ended',
      title: t('user.colEnded'),
      isCopy: false,
      render: (_value, row) =>
        row.IsCurrent ? (
          <StatusTag tone="success" dot>
            {t('user.current')}
          </StatusTag>
        ) : (
          formatDateTime(row.RevokedAt)
        ),
    },
    { key: 'endedBy', title: t('user.colEndedBy'), dataIndex: 'RevokedBy' },
  ];

  return (
    <DetailSection title={t('user.sectionHistory')} description={t('user.historyHint')}>
      <DataTable<ScopeHistoryDto>
        settingsKey={SCOPE_HISTORY_TABLE}
        rowKey="Version"
        columns={columns}
        dataSource={rows.slice(start, start + page.pageSize)}
        loading={history.isFetching}
        expandable={{
          expandedRowRender: (row) => (
            <ul>
              {row.Items.map((item) => {
                const text = [item.BusinessUnitName, item.BranchName, item.WarehouseName].join(
                  ' / ',
                );
                return <li key={text}>{text}</li>;
              })}
            </ul>
          ),
        }}
        empty={{
          title: history.isError
            ? messageOf(history.error, t('master.loadFailed'))
            : t('user.noHistory'),
        }}
        pagination={{
          ...page,
          total: rows.length,
          onChange: (next, pageSize) => setPage({ page: next, pageSize }),
        }}
      />
    </DetailSection>
  );
}
