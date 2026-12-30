import { useTranslation } from 'react-i18next';
import { useItemSearch } from './api';
import { SearchBox, type SearchBoxProps } from './SearchBox';
import type { ItemClasses, SearchedItem } from './types';

const NO_CLASSES: ItemClasses = {};

export interface ItemSearchProps<Item extends SearchedItem> extends Omit<
  SearchBoxProps<Item>,
  'placeholder' | 'disabled' | 'optionsFor' | 'idOf' | 'nameOf'
> {
  url: string;
  params?: object;
  warehouseId?: number;
  waitingText?: string;
  classes?: ItemClasses;
}

export function ItemSearch<Item extends SearchedItem>({
  url,
  params,
  warehouseId,
  waitingText,
  classes = NO_CLASSES,
  ...props
}: ItemSearchProps<Item>) {
  const { t } = useTranslation();
  const optionsFor = useItemSearch<Item>({ url, params, warehouseId, classes });

  return (
    <SearchBox<Item>
      {...props}
      optionsFor={optionsFor}
      idOf={(item) => item.ItemId}
      nameOf={(item) => item.ItemName}
      disabled={!warehouseId}
      placeholder={
        warehouseId ? t('document.itemPlaceholder') : (waitingText ?? t('document.warehouseFirst'))
      }
    />
  );
}
