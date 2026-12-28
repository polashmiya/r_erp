import { Alert, Skeleton, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DocumentPrint, DocumentStatusTag, type PrintField } from '@/kits/documents';
import { AppIcon, AppModal, DataTable, DescriptionList, TitleCell } from '@/shared/ui';
import { formatDate, formatDateTime, formatMoney } from '@/shared/utils';
import { useVoucher } from './api';
import type { VoucherDto, VoucherRef, VoucherRowDto } from './types';

const debitOf = (row: VoucherRowDto) => Math.max(row.Amount, 0);
const creditOf = (row: VoucherRowDto) => Math.max(-row.Amount, 0);
const sumOf = (rows: VoucherRowDto[], amountOf: (row: VoucherRowDto) => number) =>
  rows.reduce((sum, row) => sum + amountOf(row), 0);

const money = (amount: number) => (amount ? formatMoney(amount, { symbol: false }) : '');

export function VoucherModal({ voucher, onClose }: { voucher?: VoucherRef; onClose: () => void }) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useVoucher(voucher);
  const [printing, setPrinting] = useState(false);

  const rows = [...(data?.Rows ?? [])].sort((a, b) => b.Amount - a.Amount);
  const debit = sumOf(rows, debitOf);
  const credit = sumOf(rows, creditOf);

  const infoOf = (entry: VoucherDto): PrintField[] => [
    [t('document.date'), formatDate(entry.TransactionDate)],
    [t('document.branch'), entry.BranchName],
    [t('document.createdBy'), entry.CreatedByName],
    [t('document.createdAt'), formatDateTime(entry.CreatedAt)],
    ...(entry.InstrumentNo
      ? ([
          [t('voucher.instrumentNo'), entry.InstrumentNo],
          [t('voucher.instrumentDate'), formatDate(entry.InstrumentDate)],
        ] as PrintField[])
      : []),
    [t('voucher.narration'), entry.ManualNarration || entry.Narration?.trim()],
  ];

  const columns: TableColumnsType<VoucherRowDto> = [
    {
      key: 'account',
      title: t('voucher.account'),
      render: (_value, row) => (
        <TitleCell title={row.ChartOfAccName} subtitle={row.ChartOfAccCode} />
      ),
    },
    {
      key: 'partner',
      title: t('voucher.partner'),
      render: (_value, row) => <TitleCell title={row.PartnerName} subtitle={row.Remarks} />,
    },
    {
      key: 'debit',
      title: t('voucher.debit'),
      align: 'end',
      render: (_value, row) => money(debitOf(row)),
    },
    {
      key: 'credit',
      title: t('voucher.credit'),
      align: 'end',
      render: (_value, row) => money(creditOf(row)),
    },
  ];

  return (
    <>
      <AppModal
        open={!!voucher}
        size="lg"
        title={
          <span className="erp-option__row">
            {data?.Code ?? t('voucher.title')}
            {data && <DocumentStatusTag status={data.Status} />}
          </span>
        }
        subtitle={data?.VoucherTypeName}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: onClose },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            variant: 'primary',
            disabled: !data,
            onClick: () => setPrinting(true),
          },
        ]}
        onClose={onClose}
      >
        {isLoading && <Skeleton active />}
        {error && <Alert type="error" showIcon title={error.message || t('master.failed')} />}
        {data && (
          <div className="erp-stack">
            <DescriptionList
              columns={2}
              items={infoOf(data).map(([label, value], index, all) => ({
                key: label,
                label,
                value,
                wide: index === all.length - 1,
              }))}
            />
            <DataTable<VoucherRowDto>
              settingsKey="voucher-rows"
              rowKey={(row) => rows.indexOf(row)}
              mobileCards
              columns={columns}
              dataSource={rows}
              totals={{ debit: money(debit), credit: money(credit) }}
            />
          </div>
        )}
      </AppModal>
      {printing && data && (
        <DocumentPrint
          code={data.Code}
          title={t('voucher.printTitle', { type: data.VoucherTypeName, code: data.Code })}
          place={[data.BranchName]}
          info={infoOf(data)}
          columns={[
            { key: 'code', title: t('voucher.accountCode'), render: (row) => row.ChartOfAccCode },
            { key: 'account', title: t('voucher.account'), render: (row) => row.ChartOfAccName },
            { key: 'partner', title: t('voucher.partner'), render: (row) => row.PartnerName },
            {
              key: 'debit',
              title: t('voucher.debit'),
              isNumber: true,
              render: (row) => money(debitOf(row)),
              total: money(debit),
            },
            {
              key: 'credit',
              title: t('voucher.credit'),
              isNumber: true,
              render: (row) => money(creditOf(row)),
              total: money(credit),
            },
          ]}
          lines={rows}
          amount={debit}
          remarks={data.Remarks}
          sums={[]}
          onDone={() => setPrinting(false)}
        />
      )}
    </>
  );
}
