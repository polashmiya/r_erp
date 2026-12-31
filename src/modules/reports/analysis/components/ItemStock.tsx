import { Alert, Button } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, AppModal, DataTable, SERIAL_COLUMN_KEY, SERIAL_COLUMN_WIDTH } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import { useItemStock, type ItemStockDto } from '../api';

export function ItemStock({ itemId, name }: { itemId: number; name: string }) {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const { data = [], error, isFetching } = useItemStock(isOpen ? itemId : undefined);
  const total = data.reduce((sum, row) => sum + row.CurrentStock, 0);

  const close = () => setOpen(false);

  return (
    <>
      <Button size="small" icon={<AppIcon name="warehouse" />} onClick={() => setOpen(true)}>
        {t('analysis.stockNow')}
      </Button>
      <AppModal
        open={isOpen}
        size="lg"
        title={t('analysis.stockNow')}
        subtitle={name}
        actions={[{ key: 'close', label: t('common.close'), onClick: close }]}
        onClose={close}
      >
        {error && <Alert type="error" showIcon title={messageOf(error, t('master.failed'))} />}
        <DataTable<ItemStockDto>
          mobileCards
          settingsKey="analysis-item-stock"
          rowKey={(row) => `${row.WarehouseID}-${row.SalePrice}`}
          loading={isFetching}
          dataSource={data}
          columns={[
            {
              key: SERIAL_COLUMN_KEY,
              title: t('table.sl'),
              width: SERIAL_COLUMN_WIDTH,
              render: (_value, _row, index) => index + 1,
            },
            {
              key: 'warehouse',
              title: t('analysis.Warehouse'),
              dataIndex: 'WarehouseName',
              isTitle: true,
            },
            { key: 'branch', title: t('analysis.BranchName'), dataIndex: 'BranchName' },
            {
              key: 'price',
              title: t('analysis.SalePrice'),
              dataIndex: 'SalePrice',
              align: 'end',
              render: (price: number) => formatMoney(price, { symbol: false }),
            },
            {
              key: 'stock',
              title: t('analysis.CurrentStock'),
              dataIndex: 'CurrentStock',
              align: 'end',
              isAmount: true,
              render: formatQuantity,
            },
          ]}
          totals={{ stock: formatQuantity(total) }}
          empty={{ title: t('analysis.noStock') }}
        />
      </AppModal>
    </>
  );
}
