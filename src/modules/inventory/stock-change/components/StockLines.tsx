import { Alert, App, Button, Tooltip, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemPicker } from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { AppIcon } from '@/shared/ui';
import { formatMoney, formatQuantity } from '@/shared/utils';
import type { useStockLines } from '../api';
import { availableOf, codeOf, stockKeyOf } from '../calculation';
import { LINE_LABELS, STOCK_CHANGE_API, type StockChangeKind } from '../constants';
import { toStockLine } from '../request';
import type { ItemDisposeItemDto, StockLine, StockSource } from '../types';
import { ImportModal } from './ImportModal';
import { StockLineRow } from './StockLineRow';
import { WarehouseStockModal } from './WarehouseStockModal';

export function StockLines({
  kind,
  onChange,
  source,
  branchId,
  stock: { lines, isFetching, error },
}: {
  kind: StockChangeKind;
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
  const importing = useDisclosure();
  const labels = LINE_LABELS[kind];
  const { warehouseId, ...params } = source;
  const isBlocked = (item: ItemDisposeItemDto) =>
    kind === 'itemDispose' && availableOf(kind, item) <= 0;
  const isAdded = (item: ItemDisposeItemDto) => lines.some((line) => line.ItemId === item.ItemId);

  const addItem = (item: ItemDisposeItemDto) => {
    if (isAdded(item)) {
      void message.info(t('document.alreadyAdded', { name: item.ItemName }));
      return;
    }
    if (isBlocked(item)) {
      void message.warning(t('stockChange.itemNoStock', { name: item.ItemName }));
      return;
    }
    onChange?.([toStockLine(kind, item, stockKeyOf(source)), ...lines]);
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
            stock: formatQuantity(availableOf(kind, item)),
            unit: item.UomName,
            cost: formatMoney(item.AverageCostPrice),
          })
        }
        tagOf={(item) => isAdded(item) && t('document.added')}
        isBlocked={isBlocked}
        onPick={addItem}
        extra={
          <Tooltip title={t('stockChange.import')}>
            <Button
              icon={<AppIcon name="upload" />}
              aria-label={t('stockChange.import')}
              disabled={!warehouseId || !source.asOfDate}
              onClick={() => importing.onOpen()}
            />
          </Tooltip>
        }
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
                <th className="erp-lines__num">{t(labels.stock)}</th>
                <th>{t(labels.entered)}</th>
                <th className="erp-lines__num">{t(labels.result)}</th>
                <th className="erp-lines__num">{t(`${kind}.cost`)}</th>
                <th className="erp-lines__num">{t(`${kind}.sales`)}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <StockLineRow
                  kind={kind}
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
      <ImportModal
        kind={kind}
        open={importing.open}
        source={source}
        lines={lines}
        onImport={(next) => onChange?.(next)}
        onClose={importing.onClose}
      />
      <WarehouseStockModal
        open={warehouseStock.open}
        line={warehouseStock.data}
        branchId={branchId}
        onClose={warehouseStock.onClose}
      />
    </div>
  );
}
