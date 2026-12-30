import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks';
import { AppModal, BottomSheet } from '@/shared/ui';
import type { SearchedItem } from '../types';
import { ItemFinder, type ItemFinderProps } from './ItemFinder';

export function ItemBrowser<Item extends SearchedItem>({
  open,
  onClose,
  onAdd,
  ...props
}: ItemFinderProps<Item> & { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const phone = useIsPhone();
  const frame = {
    open,
    onClose,
    title: t('document.browse'),
    subtitle: t('document.browseHint'),
  };
  const finder = (
    <ItemFinder<Item>
      {...props}
      onAdd={(picks) => {
        onAdd(picks);
        onClose();
      }}
    />
  );

  return phone ? (
    <BottomSheet {...frame} full>
      {finder}
    </BottomSheet>
  ) : (
    <AppModal {...frame} size="lg" hideFooter>
      {finder}
    </AppModal>
  );
}
