import { Alert, Input, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PrintTable, useAttempt, type PrintColumn } from '@/kits/documents';
import { OptionSelect, useBranchOptions } from '@/kits/lookups';
import { MASTER_PAGE_SIZE, MASTER_PAGE_SIZES, messageOf } from '@/kits/master-data';
import { PeriodPicker, ReportPrint } from '@/kits/reports';
import { VoucherModal } from '@/kits/vouchers';
import {
  AppIcon,
  AppModal,
  DataTable,
  DescriptionList,
  PAGE_SIZE_ALL,
  TitleCell,
} from '@/shared/ui';
import { downloadXlsx, formatDate, formatMoney } from '@/shared/utils';
import { usePartyLedger } from './api';
import { LEDGER_EXPORT_FILE } from './constants';
import { searchEntries } from './entries';
import type { LedgerEntry, LedgerTarget } from './types';

const plain = (value: number) => formatMoney(value, { symbol: false });
const sideOf = (value: number) => (value ? plain(value) : '—');

function LedgerDialog({ target, onClose }: { target: LedgerTarget; onClose: () => void }) {
  const { t } = useTranslation();
  const attempt = useAttempt();
  const branches = useBranchOptions();
  const [period, setPeriod] = useState(target.period);
  const [branchId, setBranchId] = useState(target.branchId || undefined);
  const [search, setSearch] = useState('');
  const [{ page, pageSize }, setPaging] = useState({ page: 1, pageSize: MASTER_PAGE_SIZE });
  const [voucherId, setVoucherId] = useState<number>();
  const [printing, setPrinting] = useState(false);
  const { data, error, isFetching } = usePartyLedger(target, period, branchId);

  const entries = data?.entries ?? [];
  const totals = data?.totals ?? { opening: 0, debit: 0, credit: 0, closing: 0 };
  const found = searchEntries(entries, search);
  const hasPartner = entries.some((entry) => entry.partner);
  const title = t('ledger.titleOf', { name: target.name });
  const details = [
    t(`ledger.type_${target.typeId}`),
    period.map((date) => formatDate(date)).join(' – '),
    branches.data?.find((branch) => branch.value === branchId)?.label ?? t('report.allBranches'),
  ];
  const textOf = (entry: LedgerEntry) => (entry.isOpening ? t('ledger.opening') : entry.narration);

  const restart = () => setPaging((current) => ({ ...current, page: 1 }));

  const columns: TableColumnsType<LedgerEntry> = [
    { key: 'date', title: t('document.date'), render: (_value, row) => formatDate(row.date) },
    {
      key: 'code',
      title: t('ledger.voucherNo'),
      render: (_value, row) => (
        <TitleCell
          title={
            row.voucherId ? (
              <button
                type="button"
                className="erp-linkbtn erp-linkbtn-plain"
                onClick={() => setVoucherId(row.voucherId)}
              >
                {row.code}
              </button>
            ) : (
              row.code
            )
          }
          subtitle={row.branch}
        />
      ),
    },
    {
      key: 'transaction',
      title: t('ledger.transaction'),
      render: (_value, row) => (
        <div className="erp-cell-wrap">
          <TitleCell title={row.type || textOf(row)} subtitle={row.type && textOf(row)} />
        </div>
      ),
    },
    {
      key: 'account',
      title: t('ledger.account'),
      render: (_value, row) => <TitleCell title={row.account} subtitle={row.partner} />,
    },
    {
      key: 'debit',
      title: t('ledger.debit'),
      align: 'end',
      render: (_value, row) => sideOf(row.debit),
    },
    {
      key: 'credit',
      title: t('ledger.credit'),
      align: 'end',
      render: (_value, row) => sideOf(row.credit),
    },
    {
      key: 'balance',
      title: t('ledger.balance'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => plain(row.balance),
    },
  ];

  const textColumns = [
    { key: 'date', title: t('document.date'), value: (row: LedgerEntry) => row.date?.slice(0, 10) },
    { key: 'code', title: t('ledger.voucherNo'), value: (row: LedgerEntry) => row.code },
    { key: 'type', title: t('ledger.transaction'), value: (row: LedgerEntry) => row.type },
    { key: 'branch', title: t('document.branch'), value: (row: LedgerEntry) => row.branch },
    { key: 'account', title: t('ledger.account'), value: (row: LedgerEntry) => row.account },
    ...(hasPartner
      ? [{ key: 'partner', title: t('ledger.partner'), value: (row: LedgerEntry) => row.partner }]
      : []),
    { key: 'narration', title: t('ledger.narration'), value: textOf },
  ];
  const amountColumns = [
    { key: 'debit', title: t('ledger.debit'), total: totals.debit },
    { key: 'credit', title: t('ledger.credit'), total: totals.credit },
    { key: 'balance', title: t('ledger.balance'), total: totals.closing },
  ] as const;

  const printColumns: PrintColumn<LedgerEntry>[] = [
    ...textColumns.map(({ key, title: name, value }) => ({ key, title: name, render: value })),
    ...amountColumns.map(({ key, title: name, total }) => ({
      key,
      title: name,
      isNumber: true,
      render: (row: LedgerEntry) => plain(row[key]),
      total: plain(total),
    })),
  ];

  const exportRows = () =>
    attempt(() =>
      downloadXlsx(
        [LEDGER_EXPORT_FILE, target.code, ...period].filter(Boolean).join('_'),
        entries,
        [
          ...textColumns.map(({ title: header, value }) => ({ header, value })),
          ...amountColumns.map(({ key, title: header }) => ({
            header,
            value: (row: LedgerEntry) => row[key],
          })),
        ],
        { heading: [title, details.join(' · ')] },
      ),
    );

  return (
    <>
      <AppModal
        open
        size="xl"
        title={title}
        subtitle={details[0]}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: onClose },
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: !entries.length,
            onClick: exportRows,
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            variant: 'primary',
            disabled: !entries.length,
            onClick: () => setPrinting(true),
          },
        ]}
        onClose={onClose}
      >
        <div className="erp-stack">
          <div className="erp-table__filters erp-lines__filters">
            <PeriodPicker
              aria-label={t('report.period')}
              value={period}
              onChange={(next) => {
                setPeriod(next);
                restart();
              }}
            />
            <OptionSelect
              aria-label={t('document.branch')}
              placeholder={t('report.allBranches')}
              source={branches}
              value={branchId}
              onChange={(next?: number) => {
                setBranchId(next);
                restart();
              }}
            />
            <Input
              aria-label={t('ledger.search')}
              placeholder={t('ledger.search')}
              prefix={<AppIcon name="search" />}
              allowClear
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                restart();
              }}
            />
          </div>
          {error && <Alert type="error" showIcon title={messageOf(error, t('master.failed'))} />}
          <DescriptionList
            items={[
              ...[
                { key: 'code', value: target.code },
                { key: 'group', value: target.group },
                { key: 'mobile', value: target.mobile },
                { key: 'address', value: target.address },
              ].filter((item) => item.value),
              { key: 'opening', value: plain(totals.opening) },
              { key: 'totalDebit', value: plain(totals.debit) },
              { key: 'totalCredit', value: plain(totals.credit) },
              { key: 'closing', value: plain(totals.closing) },
            ].map((item) => ({ ...item, label: t(`ledger.${item.key}`) }))}
          />
          <DataTable<LedgerEntry>
            settingsKey="party-ledger"
            rowKey="key"
            mobileCards
            columns={columns}
            dataSource={
              pageSize === PAGE_SIZE_ALL
                ? found
                : found.slice((page - 1) * pageSize, page * pageSize)
            }
            loading={isFetching}
            totals={{
              debit: plain(totals.debit),
              credit: plain(totals.credit),
              balance: plain(totals.closing),
            }}
            empty={
              search
                ? { title: t('common.noMatchTitle'), description: t('common.noMatchText') }
                : { title: t('ledger.emptyTitle'), description: t('ledger.emptyText') }
            }
            pagination={{
              page,
              pageSize,
              pageSizeOptions: MASTER_PAGE_SIZES,
              total: found.length,
              onChange: (nextPage, nextSize) => setPaging({ page: nextPage, pageSize: nextSize }),
            }}
          />
        </div>
      </AppModal>
      <VoucherModal
        voucher={voucherId ? { id: voucherId, isPosted: true } : undefined}
        onClose={() => setVoucherId(undefined)}
      />
      {printing && (
        <ReportPrint title={title} details={details} landscape onDone={() => setPrinting(false)}>
          <PrintTable columns={printColumns} lines={entries} />
        </ReportPrint>
      )}
    </>
  );
}

export const PartyLedgerModal = ({
  target,
  onClose,
}: {
  target?: LedgerTarget;
  onClose: () => void;
}) =>
  target && (
    <LedgerDialog
      key={[target.typeId, target.id, target.branchId, ...target.period].join()}
      target={target}
      onClose={onClose}
    />
  );
