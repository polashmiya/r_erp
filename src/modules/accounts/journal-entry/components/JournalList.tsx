import { Segmented, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, DocumentStatusTag, useAttempt } from '@/kits/documents';
import {
  useFetchVoucher,
  VoucherModal,
  VoucherPrint,
  type VoucherDto,
  type VoucherRef,
} from '@/kits/vouchers';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatMoney,
  type CsvColumn,
} from '@/shared/utils';
import { pendingList, postedList } from '../api';
import {
  JOURNAL_CREATE,
  journalEditPath,
  JOURNAL_LOCATION,
  JOURNAL_PENDING,
  PENDING_EXPORT_FILE,
  POSTED_EXPORT_FILE,
  SYSTEM_VOUCHER_TYPES,
  VOUCHER_TYPES,
} from '../constants';
import { newJournalFilters } from '../request';
import type { JournalRowDto } from '../types';
import { usePostedActions } from './usePostedActions';

const LISTS = {
  journalPosted: {
    path: JOURNAL_LOCATION,
    api: postedList,
    rowKey: 'SubLedgerHeaderId',
    types: [...VOUCHER_TYPES, ...SYSTEM_VOUCHER_TYPES],
    exportFile: POSTED_EXPORT_FILE,
  },
  journalPending: {
    path: JOURNAL_PENDING,
    api: pendingList,
    rowKey: 'JournalVoucherHeaderId',
    types: VOUCHER_TYPES,
    exportFile: PENDING_EXPORT_FILE,
  },
} as const;

const day = (value?: string) => value && dayjs(value).format(API_DATE_FORMAT);
const narrationOf = (row: Partial<JournalRowDto>) => row.ManualNarration || row.Narration?.trim();

export function JournalList({ text }: { text: keyof typeof LISTS }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(JOURNAL_LOCATION);
  const attempt = useAttempt();
  const fetchVoucher = useFetchVoucher();
  const [defaultFilters] = useState(newJournalFilters);
  const [voucher, setVoucher] = useState<VoucherRef>();
  const [printing, setPrinting] = useState<VoucherDto>();
  const posted = usePostedActions(() => setVoucher(undefined));
  const { api, rowKey, types, exportFile } = LISTS[text];
  const isPosted = text === 'journalPosted';

  const refOf = (row: JournalRowDto): VoucherRef => ({ id: row[rowKey], isPosted });

  const columns: TableColumnsType<JournalRowDto> = [
    {
      key: 'code',
      title: t('journal.voucherNo'),
      render: (_value, row) => <TitleCell title={row.Code} subtitle={row.TransactionTypeName} />,
    },
    {
      key: 'date',
      title: t('document.date'),
      render: (_value, row) => (
        <TitleCell
          title={formatDate(row.TransactionDate)}
          subtitle={t('journal.madeAt', { time: formatDateTime(row.CreatedAt) })}
        />
      ),
    },
    { key: 'branch', title: t('document.branch'), dataIndex: 'BranchName' },
    {
      key: 'narration',
      title: t('voucher.narration'),
      render: (_value, row) => <div className="erp-cell-wrap">{narrationOf(row)}</div>,
    },
    {
      key: 'amount',
      title: t('journal.amount'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.Amount),
    },
    ...(isPosted
      ? []
      : [
          {
            key: 'status',
            title: t('master.colStatus'),
            fixed: 'right' as const,
            isCopy: false,
            render: (_value: unknown, row: JournalRowDto) =>
              row.Status && <DocumentStatusTag status={row.Status} />,
          },
        ]),
  ];

  const exportColumns: CsvColumn<Partial<JournalRowDto>>[] = [
    { header: t('journal.voucherNo'), value: (row) => row.Code },
    { header: t('document.date'), value: (row) => day(row.TransactionDate) },
    { header: t('document.createdAt'), value: (row) => day(row.CreatedAt) },
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('journal.type'), value: (row) => row.TransactionTypeName },
    { header: t('voucher.narration'), value: narrationOf },
    { header: t('journal.amount'), value: (row) => row.Amount },
    ...(isPosted
      ? []
      : [{ header: t('master.colStatus'), value: (row: Partial<JournalRowDto>) => row.Status }]),
  ];

  return (
    <>
      <DocumentListPage
        text={text}
        api={api}
        defaultFilters={defaultFilters}
        filters={[
          {
            key: 'transactionTypeId',
            label: t('journal.type'),
            options: types.map((id) => ({ value: String(id), label: t(`journal.type_${id}`) })),
          },
        ]}
        summary={
          <Segmented
            className="erp-tabs"
            value={LISTS[text].path}
            options={Object.entries(LISTS).map(([key, { path }]) => ({
              value: path,
              label: t(`${key}.tab`),
            }))}
            onChange={(path) => void navigate(path)}
          />
        }
        columns={columns}
        rowKey={rowKey}
        onRowClick={(row) => setVoucher(refOf(row))}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => setVoucher(refOf(row)),
          },
          {
            key: 'edit',
            label: t('common.edit'),
            icon: <AppIcon name="edit" />,
            hidden: !access.edit || row.Status !== 'Pending',
            onClick: () => navigate(journalEditPath(row.JournalVoucherHeaderId)),
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            onClick: () => attempt(async () => setPrinting(await fetchVoucher(refOf(row)))),
          },
        ]}
        newAction={{
          key: 'new',
          label: t('journal.new'),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          onClick: () => navigate(JOURNAL_CREATE),
        }}
        exportFile={exportFile}
        exportColumns={exportColumns}
      />
      <VoucherModal
        voucher={voucher}
        actionsOf={posted.actionsOf}
        onClose={() => setVoucher(undefined)}
      />
      {posted.modals}
      {printing && <VoucherPrint voucher={printing} onDone={() => setPrinting(undefined)} />}
    </>
  );
}
