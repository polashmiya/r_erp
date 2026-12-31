import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export interface FilterLineProps {
  chips: { key: string; label?: ReactNode; text?: ReactNode }[];
  onOpen: () => void;
}

export function FilterLine({ chips, onOpen }: FilterLineProps) {
  const { t } = useTranslation();
  return (
    <button type="button" className="erp-fline" aria-haspopup="dialog" onClick={onOpen}>
      <AppIcon name="filter" />
      <span className={chips.length ? 'sr-only' : 'erp-fline__empty'}>{t('filter.title')}</span>
      <span className="erp-fline__chips">
        {chips.map(({ key, label, text }) => (
          <span key={key} className="erp-fline__chip">
            {label}
            {text && <b>{text}</b>}
          </span>
        ))}
      </span>
      <AppIcon name="down" />
    </button>
  );
}
