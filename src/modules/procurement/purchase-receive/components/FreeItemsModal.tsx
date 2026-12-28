import { App, InputNumber } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppModal, RowActions, AppIcon, TitleCell } from '@/shared/ui';
import type { FreeLine, ReceiveLine } from '../types';
import { ItemSearch } from './ItemSearch';

export function FreeItemsModal({
  open,
  line,
  warehouseId,
  onChange,
  onClose,
}: {
  open: boolean;
  line?: ReceiveLine;
  warehouseId?: number;
  onChange: (items: FreeLine[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const items = line?.FreeItems ?? [];
  const isAdded = (itemId: number) => items.some((item) => item.ItemId === itemId);

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={t('purchaseReceive.freeItems')}
      subtitle={line && t('purchaseReceive.freeFor', { name: line.ItemName })}
      actions={[{ key: 'done', label: t('common.close'), onClick: onClose }]}
    >
      <div className="erp-stack">
        <ItemSearch
          label={t('purchaseReceive.freeSearch')}
          warehouseId={warehouseId}
          isAdded={isAdded}
          onPick={(item) => {
            if (isAdded(item.ItemId))
              return void message.info(t('purchaseReceive.alreadyAdded', { name: item.ItemName }));
            onChange([
              ...items,
              {
                ItemId: item.ItemId,
                ItemName: item.ItemName,
                ItemCode: item.ItemCode || item.BarCode,
                UomName: item.UomName,
                Qty: 1,
              },
            ]);
          }}
        />
        {items.length > 0 && (
          <div className="erp-subtable">
            <table>
              <thead>
                <tr>
                  <th>{t('purchaseReceive.item')}</th>
                  <th className="erp-lines__qty">{t('purchaseReceive.qty')}</th>
                  <th className="erp-subtable__col-action" aria-label={t('table.actions')} />
                </tr>
              </thead>
              <tbody>
                {items.map((free) => (
                  <tr key={free.ItemId}>
                    <td>
                      <TitleCell
                        title={free.ItemName}
                        subtitle={[free.ItemCode, free.UomName].filter(Boolean).join(' · ')}
                      />
                    </td>
                    <td>
                      <InputNumber<number>
                        min={0}
                        controls={false}
                        className="erp-number"
                        aria-label={`${t('purchaseReceive.freeQty')}: ${free.ItemName}`}
                        value={free.Qty}
                        status={free.Qty ? undefined : 'error'}
                        onChange={(Qty) =>
                          onChange(
                            items.map((item) =>
                              item.ItemId === free.ItemId ? { ...item, Qty } : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td>
                      <RowActions
                        actions={[
                          {
                            key: 'remove',
                            label: `${t('purchaseReceive.remove')}: ${free.ItemName}`,
                            icon: <AppIcon name="delete" />,
                            danger: true,
                            onClick: () =>
                              onChange(items.filter((item) => item.ItemId !== free.ItemId)),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppModal>
  );
}
