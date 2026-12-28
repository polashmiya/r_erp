import { Alert, App, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemPicker } from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { useStockLines } from '../api';
import { availableOf, codeOf, stockKeyOf } from '../calculation';
import { STOCK_CHANGE_API } from '../constants';
import { toStockLine } from '../request';
import type { ItemDisposeItemDto, StockLine, StockSource } from '../types';
import { StockLineRow } from './StockLineRow';
import { WarehouseStockModal } from './WarehouseStockModal';

export function StockLines({
  onChange,
  source,
  branchId,
  stock: { lines, isFetching, error },
}: {
  onChange?: (lines: StockLine[]) => void;
  source: StockSource;
  branchId?: number;
  stock: ReturnType<typeof useStockLines>;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const search = useRef<RefSelectProps>(null);
  const [newest, setNewest] = useState<number>();
  const warehouseStock = useDisclosure<StockLine>();
  const { warehouseId, ...params } = source;
  const isAdded = (item: ItemDisposeItemDto) => lines.some((line) => line.ItemId === item.ItemId);

  const addItem = (item: ItemDisposeItemDto) => {
    if (isAdded(item)) {
      void message.info(t('document.alreadyAdded', { name: item.ItemName }));
      return;
    }
    if (availableOf(item) <= 0) {
      void message.warning(t('stockChange.itemNoStock', { name: item.ItemName }));
      return;
    }
    onChange?.([toStockLine(item, stockKeyOf(source)), ...lines]);
    setNewest(item.ItemId);
  };

  return (
    <div className="erp-stack">
      <ItemPicker<ItemDisposeItemDto>
        ref={search}
        url={STOCK_CHANGE_API.items}
        params={params}
        warehouseId={warehouseId}
        detailOf={(item) =>
          t('stockChange.itemOption', {
            code: codeOf(item),
            stock: formatQuantity(availableOf(item)),
            unit: item.UomName,
            cost: formatMoney(item.AverageCostPrice),
          })
        }
        tagOf={(item) => isAdded(item) && t('document.added')}
        isBlocked={(item) => availableOf(item) <= 0}
        onPick={addItem}
      />
      {error && <Alert type="error" showIcon title={error.message || t('master.failed')} />}
      {lines.length > 0 && (
        <div className="erp-subtable erp-lines" aria-busy={isFetching}>
          <table>
            <thead>
              <tr>
                <th>{t('table.sl')}</th>
                <th>{t('document.item')}</th>
                <th className="erp-lines__num">{t('document.averageCost')}</th>
                <th className="erp-lines__num">{t('document.salePrice')}</th>
                <th className="erp-lines__num">{t('stockChange.stock')}</th>
                <th>{t('itemDispose.qty')}</th>
                <th className="erp-lines__num">{t('stockChange.stockAfter')}</th>
                <th className="erp-lines__num">{t('stockChange.cost')}</th>
                <th className="erp-lines__num">{t('stockChange.salesValue')}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <StockLineRow
                  key={line.ItemId}
                  line={line}
                  serial={index + 1}
                  isNewest={line.ItemId === newest}
                  isLoading={isFetching}
                  onQty={(Qty) =>
                    onChange?.(
                      lines.map((other) =>
                        other.ItemId === line.ItemId ? { ...other, Qty } : other,
                      ),
                    )
                  }
                  onRemove={() => onChange?.(lines.filter((other) => other.ItemId !== line.ItemId))}
                  onShowStock={() => warehouseStock.onOpen(line)}
                  onNext={() => search.current?.focus()}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <WarehouseStockModal
        open={warehouseStock.open}
        line={warehouseStock.data}
        branchId={branchId}
        onClose={warehouseStock.onClose}
      />
    </div>
  );
}
