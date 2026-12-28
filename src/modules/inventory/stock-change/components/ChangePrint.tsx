import { useTranslation } from 'react-i18next';
import { DocumentPrint, DocumentReceipt, type PrintField } from '@/kits/documents';
import { formatDate, formatDateTime, formatMoney, formatQuantity } from '@/shared/utils';
import { codeOf } from '../calculation';
import type { StockChangeKind } from '../constants';
import { savedSums, totalRows } from '../totals';
import type { ItemDisposeDetailDto } from '../types';

const money = (value: number) => formatMoney(value, { symbol: false });

export function ChangePrint({
  kind,
  details: { Header: header, Items: items },
  receipt,
  onDone,
}: {
  kind: StockChangeKind;
  details: ItemDisposeDetailDto;
  receipt: boolean;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const paper = {
    code: header.Code,
    title: t(`${kind}.printTitle`, { code: header.Code }),
    place: [header.BranchName],
    sums: totalRows(t, savedSums(header)),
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
          detail: `${formatQuantity(line.DisposeQty)} ${line.UomName ?? ''} × ${money(line.AverageCostPrice)}`,
          amount: money(line.DisposeCost),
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
        {
          key: 'averageCost',
          title: t('document.averageCost'),
          isNumber: true,
          render: (line) => money(line.AverageCostPrice),
        },
        {
          key: 'salePrice',
          title: t('document.salePrice'),
          isNumber: true,
          render: (line) => money(line.SalesPrice),
        },
        {
          key: 'qty',
          title: t(`${kind}.qty`),
          isNumber: true,
          render: (line) => formatQuantity(line.DisposeQty),
          total: formatQuantity(header.TotalQty),
        },
        {
          key: 'cost',
          title: t('stockChange.cost'),
          isNumber: true,
          render: (line) => money(line.DisposeCost),
          total: money(header.TotalCost),
        },
        {
          key: 'sales',
          title: t('stockChange.salesValue'),
          isNumber: true,
          render: (line) => money(line.DisposeSales),
          total: money(header.TotalSales),
        },
      ]}
      lines={items}
      amount={header.TotalCost}
      remarks={header.Remarks}
    />
  );
}
