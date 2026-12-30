import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { DocumentStatusTag } from '@/kits/documents';
import { TitleCell, type ListFilterDef } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatMoney,
  type CsvColumn,
} from '@/shared/utils';
import type { JournalFilters, JournalRowDto } from '../types';

type JournalColumns = TableColumnsType<JournalRowDto>;
type ExportColumns = CsvColumn<Partial<JournalRowDto>>[];

const day = (value?: string) => value && dayjs(value).format(API_DATE_FORMAT);
const narrationOf = (row: Partial<JournalRowDto>) => row.ManualNarration || row.Narration?.trim();

export function useJournalTable(types: readonly number[], extra?: 'status' | 'maker') {
  const { t } = useTranslation();
  const only = <Item,>(name: typeof extra, item: Item) => (extra === name ? [item] : []);

  const columns: JournalColumns = [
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
    {
      key: 'branch',
      title: t('document.branch'),
      render: (_value, row) => (
        <TitleCell
          title={row.BranchName}
          subtitle={extra === 'maker' && t('journal.madeBy', { name: row.CreatedByName })}
        />
      ),
    },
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
    ...only<JournalColumns[number]>('status', {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => row.Status && <DocumentStatusTag status={row.Status} />,
    }),
  ];

  const exportColumns: ExportColumns = [
    { header: t('journal.voucherNo'), value: (row) => row.Code },
    { header: t('document.date'), value: (row) => day(row.TransactionDate) },
    { header: t('document.createdAt'), value: (row) => day(row.CreatedAt) },
    ...only<ExportColumns[number]>('maker', {
      header: t('document.createdBy'),
      value: (row) => row.CreatedByName,
    }),
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('journal.type'), value: (row) => row.TransactionTypeName },
    { header: t('voucher.narration'), value: narrationOf },
    { header: t('journal.amount'), value: (row) => row.Amount },
    ...only<ExportColumns[number]>('status', {
      header: t('master.colStatus'),
      value: (row) => row.Status,
    }),
  ];

  const filters: ListFilterDef<JournalFilters>[] = [
    {
      key: 'transactionTypeId',
      label: t('journal.type'),
      options: types.map((id) => ({ value: String(id), label: t(`journal.type_${id}`) })),
    },
  ];

  return { columns, exportColumns, filters };
}
