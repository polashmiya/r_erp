import { Alert, Skeleton } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppModal, DescriptionList } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { useWarehouseStock } from '../api';
import type { StockLine } from '../types';

export function WarehouseStockModal({
  open,
  line,
  branchId,
  onClose,
}: {
  open: boolean;
  line?: StockLine;
  branchId?: number;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { data, isLoading, error } = useWarehouseStock(branchId, open ? line?.ItemId : undefined);

  return (
    <AppModal
      open={open}
      onClose={onClose}
      size="sm"
      hideFooter
      title={t('stockChange.warehouseStock')}
      subtitle={line?.ItemName}
    >
      {isLoading && <Skeleton active />}
      {error && <Alert type="error" showIcon title={error.message || t('master.failed')} />}
      <DescriptionList
        columns={2}
        items={(data ?? []).map((warehouse) => ({
          key: String(warehouse.WarehouseId),
          label: warehouse.WarehouseName,
          value: `${formatQuantity(warehouse.CurrentStock)} ${line?.UomName ?? ''}`,
        }))}
      />
    </AppModal>
  );
}
