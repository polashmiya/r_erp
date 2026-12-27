import { useTranslation } from 'react-i18next';
import type { MetalType } from '../types';

export function MetalTypeTabs({
  types,
  value,
  onChange,
}: {
  types: MetalType[];
  value: number;
  onChange: (metalTypeId: number) => void;
}) {
  const { t } = useTranslation();

  return (
    <span className="erp-section-tabs" role="tablist" aria-label={t('metalProfile.fieldMetalType')}>
      {types.map(({ MetalTypeId, MetalName }) => (
        <button
          key={MetalTypeId}
          type="button"
          role="tab"
          aria-selected={MetalTypeId === value}
          className={`erp-section-tabs__item${MetalTypeId === value ? ' is-active' : ''}`}
          onClick={() => onChange(MetalTypeId)}
        >
          {MetalName}
        </button>
      ))}
    </span>
  );
}
