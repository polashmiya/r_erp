import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { DataTable } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { useItemStock } from '../api';
import type { ItemWarehouseStockDto } from '../types';

export function WarehouseStock({ itemId }: { itemId: number }) {
  const { t } = useTranslation();
  const stock = useItemStock(itemId);

  const columns: TableColumnsType<ItemWarehouseStockDto> = [
    { key: 'warehouse', title: t('itemProfile.warehouse'), dataIndex: 'WarehouseName' },
    { key: 'code', title: t('itemProfile.warehouseCode'), dataIndex: 'WarehouseCode' },
    { key: 'branch', title: t('itemProfile.branch'), dataIndex: 'BranchName' },
    {
      key: 'opening',
      title: t('itemProfile.openingStock'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.OpeningStock),
    },
    {
      key: 'current',
      title: t('itemProfile.stock'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatQuantity(row.CurrentStock),
    },
  ];

  return (
    <DataTable<ItemWarehouseStockDto>
      settingsKey="item-stock"
      rowKey="WarehouseId"
      mobileCards
      columns={columns}
      dataSource={stock.data ?? []}
      loading={stock.isFetching}
      empty={{
        title: t(stock.isError ? 'itemProfile.stockFailed' : 'itemProfile.noStock'),
        description: stock.error?.message,
      }}
    />
  );
}
