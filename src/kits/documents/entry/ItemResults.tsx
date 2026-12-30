import { Checkbox } from 'antd';
import { useTranslation } from 'react-i18next';
import { NumberStepper, SoftTag, TitleCell } from '@/shared/ui';
import type { ItemPick, ItemSource, SearchedItem } from '../types';

export function ItemResults<Item extends SearchedItem>({
  items,
  source: { detailOf, blockedText },
  isAdded,
  picked,
  asksQty,
  onPick,
}: {
  items: Item[];
  source: ItemSource<Item>;
  isAdded: (item: Item) => boolean;
  picked: ReadonlyMap<number, ItemPick<Item>>;
  asksQty: boolean;
  onPick: (item: Item, qty: number) => void;
}) {
  const { t } = useTranslation();

  return (
    <ul className="erp-pick">
      {items.map((item) => {
        const qty = picked.get(item.ItemId)?.qty ?? 0;
        const blocked = blockedText?.(item);
        const label = t('document.tickItem', { name: item.ItemName });
        return (
          <li key={item.ItemId} className={qty ? 'is-picked' : undefined}>
            <label className="erp-pick__item">
              <Checkbox
                checked={qty > 0}
                disabled={!!blocked}
                aria-label={label}
                onChange={(event) => onPick(item, event.target.checked ? 1 : 0)}
              />
              <TitleCell title={item.ItemName} subtitle={blocked ?? detailOf(item)} />
            </label>
            {isAdded(item) && <SoftTag>{t('document.added')}</SoftTag>}
            {asksQty && qty > 0 && (
              <NumberStepper
                aria-label={`${t('document.qty')}: ${item.ItemName}`}
                value={qty}
                precision={undefined}
                onChange={(value) => onPick(item, value ?? 0)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
