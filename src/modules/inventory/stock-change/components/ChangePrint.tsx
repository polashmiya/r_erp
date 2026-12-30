import { useTranslation } from 'react-i18next';
import { DocumentPrint, DocumentReceipt, type PrintField } from '@/kits/documents';
import { formatDate, formatDateTime } from '@/shared/utils';
import { codeOf } from '../calculation';
import { kindOf } from '../constants';
import { lineColumns } from '../line-columns';
import { savedSums, totalRows } from '../totals';
import type { ItemDisposeDetailDto } from '../types';

const NO_SYMBOL = { symbol: false };

export function ChangePrint({
  details: { Header: header, Items: items },
  receipt,
  onDone,
}: {
  details: ItemDisposeDetailDto;
  receipt: boolean;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const kind = kindOf(header.AdjustmentTypeId);
  const columns = lineColumns(t, header, NO_SYMBOL);
  const valuesOf = Object.fromEntries(columns.map(({ key, valueOf }) => [key, valueOf]));
  const paper = {
    code: header.Code,
    title: t(`${kind}.printTitle`, { code: header.Code }),
    place: [header.BranchName],
    sums: totalRows(t, kind, savedSums(header)),
    onDone,
  };
  const info: PrintField[] = [
    [t('document.date'), formatDate(header.TransactionDate)],
    [t('master.colStatus'), t(`document.status_${header.Status}`)],
    [t('document.warehouse'), `${header.BranchName} · ${header.WarehouseName}`],
    [t('document.createdBy'), header.CreatedByName],
  ];

  if (receipt)
    return (
      <DocumentReceipt
        {...paper}
        info={[...info, [t('document.remarks'), header.Remarks]]}
        lines={items.map((line) => ({
          key: line.ItemDisposeDetailsId,
          name: line.ItemName,
          detail: `${valuesOf.qty?.(line)} ${line.UomName ?? ''} × ${valuesOf.averageCost?.(line)}`,
          amount: valuesOf.cost?.(line) ?? '',
        }))}
      />
    );

  return (
    <DocumentPrint
      {...paper}
      info={[
        ...info,
        [t('document.approvedBy'), header.ApprovedByName],
        [t('document.approvedAt'), formatDateTime(header.ApprovedAt)],
      ]}
      columns={[
        { key: 'code', title: t('document.itemCode'), render: codeOf },
        { key: 'item', title: t('document.item'), render: (line) => line.ItemName },
        ...columns.map(({ valueOf, ...column }) => ({
          ...column,
          isNumber: true,
          render: valueOf,
        })),
      ]}
      lines={items}
      amount={kind === 'itemDispose' ? header.TotalCost : undefined}
      remarks={header.Remarks}
    />
  );
}
