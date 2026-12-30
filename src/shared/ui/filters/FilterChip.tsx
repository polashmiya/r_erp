import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export interface FilterChipProps {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  text?: ReactNode;
  set?: boolean;
  waiting?: boolean;
  expanded?: boolean;
  toggle?: boolean;
  onClick?: () => void;
  onClear?: () => void;
}

export function FilterChip({
  ref,
  label,
  text,
  set,
  waiting,
  expanded,
  toggle,
  onClick,
  onClear,
}: FilterChipProps) {
  const { t } = useTranslation();
  const state = [set && 'is-set', waiting && 'is-waiting', expanded && 'is-open'];

  return (
    <span className={['erp-fchip', ...state].filter(Boolean).join(' ')}>
      <button
        ref={ref}
        type="button"
        aria-expanded={toggle ? undefined : expanded}
        aria-haspopup={toggle ? undefined : 'dialog'}
        aria-pressed={toggle ? set : undefined}
        onClick={onClick}
      >
        <span className="erp-fchip__label">{label}</span>
        {!toggle && (
          <>
            <span className="erp-fchip__text">{text ?? t('filter.all')}</span>
            <AppIcon name="down" />
          </>
        )}
      </button>
      {onClear && set && !toggle && (
        <button
          type="button"
          className="erp-fchip__clear"
          aria-label={t('filter.clear', { label })}
          onClick={onClear}
        >
          <AppIcon name="close" />
        </button>
      )}
    </span>
  );
}
