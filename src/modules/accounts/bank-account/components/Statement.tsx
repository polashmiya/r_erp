import type { TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MASTER_PAGE_SIZE, MASTER_PAGE_SIZES } from '@/kits/master-data';
import {
  DataTable,
  DateRangeFilter,
  DescriptionList,
  DetailSection,
  PAGE_SIZE_ALL,
} from '@/shared/ui';
import { formatDate, formatMoney } from '@/shared/utils';
import type { BankAccountDetailDto, BankAccountTransactionDto, StatementPeriod } from '../types';

export function Statement({
  detail,
  loading,
  period,
  onPeriodChange,
}: {
  detail: BankAccountDetailDto;
  loading: boolean;
  period: StatementPeriod;
  onPeriodChange: (period: StatementPeriod) => void;
}) {
  const { t } = useTranslation();
  const [{ page, pageSize }, setPaging] = useState({ page: 1, pageSize: MASTER_PAGE_SIZE });
  const { Transactions: rows, BankAccount: account } = detail;

  const columns: TableColumnsType<BankAccountTransactionDto> = [
    {
      key: 'date',
      title: t('document.date'),
      render: (_value, row) => formatDate(row.TransactionDate),
    },
    { key: 'code', title: t('bankAccount.voucher'), dataIndex: 'SubLedgerCode' },
    { key: 'branch', title: t('document.branch'), dataIndex: 'BranchName' },
    {
      key: 'type',
      title: t('bankAccount.transaction'),
      render: (_value, row) => (
        <>
          {row.TransactionTypeName}
          <div className="erp-cell-sub erp-cell-wrap">{row.Narration}</div>
        </>
      ),
    },
    {
      key: 'debit',
      title: t('bankAccount.debit'),
      align: 'end',
      render: (_value, row) => formatMoney(row.Debit),
    },
    {
      key: 'credit',
      title: t('bankAccount.credit'),
      align: 'end',
      render: (_value, row) => formatMoney(row.Credit),
    },
    {
      key: 'balance',
      title: t('bankAccount.balance'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.Balance),
    },
  ];

  return (
    <DetailSection
      title={t('bankAccount.statement')}
      extra={
        <div>
          <DateRangeFilter
            label={t('document.date')}
            from={period.from}
            to={period.to}
            onChange={(from, to) => {
              setPaging((current) => ({ ...current, page: 1 }));
              onPeriodChange({ from, to });
            }}
          />
        </div>
      }
    >
      <DescriptionList
        items={[
          { key: 'opening', label: t('bankAccount.opening'), value: detail.OpeningBalance },
          { key: 'closing', label: t('bankAccount.closing'), value: detail.ClosingBalance },
        ].map((item) => ({ ...item, value: formatMoney(item.value) }))}
      />
      <DataTable<BankAccountTransactionDto>
        settingsKey="bank-statement"
        rowKey={(row) => rows.indexOf(row)}
        mobileCards
        columns={columns}
        dataSource={
          pageSize === PAGE_SIZE_ALL ? rows : rows.slice((page - 1) * pageSize, page * pageSize)
        }
        loading={loading}
        totals={{
          debit: formatMoney(detail.TotalDebit),
          credit: formatMoney(detail.TotalCredit),
          balance: formatMoney(detail.ClosingBalance),
        }}
        empty={{
          title: t('bankAccount.noTransactions'),
          description: t(
            account.ChartOfAccId ? 'bankAccount.noneInPeriod' : 'bankAccount.noLedger',
          ),
        }}
        pagination={{
          page,
          pageSize,
          pageSizeOptions: MASTER_PAGE_SIZES,
          total: rows.length,
          onChange: (nextPage, nextSize) => setPaging({ page: nextPage, pageSize: nextSize }),
        }}
      />
    </DetailSection>
  );
}
