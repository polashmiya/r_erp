import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { DocumentDetailsPage, toTotalRows, type DocumentDetails } from '@/kits/documents';
import { AppIcon, TitleCell, type RowAction } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import { useStockChange } from '../api';
import { codeOf } from '../calculation';
import { kindOf } from '../constants';
import { lineColumns } from '../line-columns';
import { savedSums, totalRows } from '../totals';
import type { ItemDisposeDetailDto, ItemDisposeHeaderDto, ItemDisposeLineDto } from '../types';

const WITH_SYMBOL = { symbol: true };
const BOLD_COLUMNS = ['qty', 'cost'];
const MONEY_ROWS = 3;

export function ChangeDetails({
  backTo,
  actionsOf,
}: {
  backTo: string;
  actionsOf: (header: ItemDisposeHeaderDto) => RowAction[];
}) {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const { data, isLoading, error } = useStockChange(Number(params.get('id')));
  const kind = kindOf(data?.Header.AdjustmentTypeId ?? 0);

  const columnsOf = (header: ItemDisposeHeaderDto): TableColumnsType<ItemDisposeLineDto> => [
    {
      key: 'item',
      title: t('document.item'),
      render: (_value, line) => (
        <TitleCell
          title={line.ItemName}
          subtitle={[codeOf(line), line.UomName, line.SupplierName].filter(Boolean).join(' · ')}
        />
      ),
    },
    ...lineColumns(t, header, WITH_SYMBOL).map(({ key, title, valueOf, noteOf }) => ({
      key,
      title,
      align: 'end' as const,
      isAmount: key === 'cost',
      render: (_value: unknown, line: ItemDisposeLineDto) => {
        const note = noteOf?.(line);
        if (note) return <TitleCell title={valueOf(line)} subtitle={note} />;
        return BOLD_COLUMNS.includes(key) ? <strong>{valueOf(line)}</strong> : valueOf(line);
      },
    })),
  ];

  const detailsOf = ({
    Header: header,
    Items,
    History,
  }: ItemDisposeDetailDto): DocumentDetails<ItemDisposeLineDto> => {
    const totals = toTotalRows(totalRows(t, kind, savedSums(header)));
    return {
      icon: <AppIcon name="warehouse" />,
      code: header.Code,
      status: header.Status,
      about: { icon: <AppIcon name="file-text" />, label: t(`${kind}.title`) },
      date: header.TransactionDate,
      place: `${header.BranchName} · ${header.WarehouseName}`,
      actions: actionsOf(header),
      money: totals.slice(-MONEY_ROWS),
      info: [
        [t('document.rejectReason'), header.RejectReason],
        [t('document.reviewComment'), header.ReviewComment],
        [t('document.createdBy'), header.CreatedByName],
        [t('document.createdAt'), formatDateTime(header.CreatedAt)],
        [t('document.modifiedBy'), header.ModifiedByName],
        [t('document.modifiedAt'), header.ModifiedAt && formatDateTime(header.ModifiedAt)],
        [t('document.approvedBy'), header.ApprovedByName],
        [t('document.approvedAt'), header.ApprovedAt && formatDateTime(header.ApprovedAt)],
        [t('document.voucher'), header.VoucherCode],
        [t('document.remarks'), header.Remarks],
      ],
      totals,
      settingsKey: `${kind}-lines`,
      rowKey: 'ItemDisposeDetailsId',
      columns: columnsOf(header),
      lines: Items,
      history: History,
    };
  };

  return (
    <DocumentDetailsPage<ItemDisposeLineDto>
      loading={isLoading}
      error={error?.message}
      missingTitle={t('stockChange.notFound')}
      backTo={backTo}
      document={data && detailsOf(data)}
    />
  );
}
