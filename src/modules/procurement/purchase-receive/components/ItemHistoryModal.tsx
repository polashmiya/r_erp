import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppModal, DataTable, DescriptionList } from '@/shared/ui';
import { formatDate, formatMoney, formatQuantity } from '@/shared/utils';
import { useItemHistory } from '../api';
import type { ItemHistoryDto, ReceiveLine } from '../types';

type HistoryRow = ItemHistoryDto['Purchases'][number];

export function ItemHistoryModal({
  open,
  line,
  onClose,
}: {
  open: boolean;
  line?: ReceiveLine;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const history = useItemHistory(open ? line?.ItemId : undefined);
  const item = history.data?.Item;

  const columns: TableColumnsType<HistoryRow> = [
    {
      key: 'code',
      title: t('purchaseReceive.colCode'),
      dataIndex: 'PurchaseReceiveCode',
    },
    {
      key: 'date',
      title: t('purchaseReceive.colDate'),
      render: (_value, row) => formatDate(row.TransactionDate),
    },
    { key: 'supplier', title: t('purchaseReceive.supplier'), dataIndex: 'SupplierName' },
    {
      key: 'cost',
      title: t('purchaseReceive.cost'),
      align: 'end',
      render: (_value, row) => formatMoney(row.CostPrice),
    },
    {
      key: 'qty',
      title: t('purchaseReceive.qty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.Qty),
    },
    {
      key: 'free',
      title: t('purchaseReceive.freeQty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.FreeQty),
    },
  ];

  return (
    <AppModal
      open={open}
      onClose={onClose}
      size="lg"
      hideFooter
      title={t('purchaseReceive.history')}
      subtitle={line?.ItemName}
    >
      <div className="erp-stack is-loose">
        <DescriptionList
          columns={4}
          items={[
            {
              key: 'last',
              label: t('purchaseReceive.lastCost'),
              value: item && formatMoney(item.LastCostPrice),
            },
            {
              key: 'average',
              label: t('purchaseReceive.averageCost'),
              value: item && formatMoney(item.AverageCostPrice),
            },
            {
              key: 'sale',
              label: t('purchaseReceive.salePrice'),
              value: item && formatMoney(item.SalesPrice),
            },
            {
              key: 'stock',
              label: t('purchaseReceive.totalStock'),
              value: item && formatQuantity(item.TotalStock),
            },
          ]}
        />
        <DataTable<HistoryRow>
          settingsKey="purchase-item-history"
          rowKey="PurchaseReceiveId"
          mobileCards
          columns={columns}
          dataSource={history.data?.Purchases ?? []}
          loading={history.isFetching}
          empty={{
            title: t(
              history.isError ? 'purchaseReceive.historyFailed' : 'purchaseReceive.noHistory',
            ),
            description: history.error?.message,
          }}
        />
      </div>
    </AppModal>
  );
}
