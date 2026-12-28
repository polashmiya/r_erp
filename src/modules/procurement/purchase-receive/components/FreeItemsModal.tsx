import { App } from 'antd';
import { useTranslation } from 'react-i18next';
import { ItemSearch, NumberCell } from '@/kits/documents';
import { AppModal, RowActions, AppIcon, TitleCell } from '@/shared/ui';
import type { FreeLine, ReceiveLine } from '../types';
import { useReceiveItems } from './useReceiveItems';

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
  const source = useReceiveItems(isAdded);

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
          {...source}
          label={t('purchaseReceive.freeSearch')}
          warehouseId={warehouseId}
          onPick={(item) => {
            if (isAdded(item.ItemId))
              return void message.info(t('document.alreadyAdded', { name: item.ItemName }));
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
                  <th>{t('document.item')}</th>
                  <th className="erp-lines__qty">{t('document.qty')}</th>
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
                      <NumberCell
                        aria-label={`${t('document.freeQty')}: ${free.ItemName}`}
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
                            label: `${t('document.remove')}: ${free.ItemName}`,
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
