import { useTranslation } from 'react-i18next';
import { useItemSearch } from './api';
import { SearchBox, type SearchBoxProps } from './SearchBox';
import type { ItemSource, SearchedItem } from './types';

export interface ItemSearchProps<Item extends SearchedItem> extends Pick<
  SearchBoxProps<Item>,
  'ref' | 'label' | 'tagOf' | 'takesQty' | 'onPick'
> {
  source: ItemSource<Item>;
  warehouseId?: number;
  waitingText?: string;
}

export function ItemSearch<Item extends SearchedItem>({
  source: { url, params, detailOf, blockedText },
  warehouseId,
  waitingText,
  ...props
}: ItemSearchProps<Item>) {
  const { t } = useTranslation();
  const optionsFor = useItemSearch<Item>({ url, params, warehouseId });

  return (
    <SearchBox<Item>
      {...props}
      optionsFor={optionsFor}
      idOf={(item) => item.ItemId}
      nameOf={(item) => item.ItemName}
      detailOf={detailOf}
      isBlocked={blockedText && ((item) => !!blockedText(item))}
      codesOf={(item) => [item.BarCode, item.Barcode, item.ItemCode]}
      disabled={!warehouseId}
      placeholder={
        warehouseId ? t('document.itemPlaceholder') : (waitingText ?? t('document.warehouseFirst'))
      }
    />
  );
}
