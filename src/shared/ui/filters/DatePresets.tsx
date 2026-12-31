import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { API_DATE_FORMAT, formatDate } from '@/shared/utils/format';
import { useDatePresets } from './date-presets';
import { presetOf } from './filter-text';

export interface DatePresetsProps {
  from: string | null;
  to: string | null;
  touch?: boolean;
  onPick: (from: string, to: string) => void;
}

export function DatePresets({ from: first, to: last, touch, onPick }: DatePresetsProps) {
  const presets = useDatePresets();
  const active = presetOf(presets, first, last);

  return (
    <div className={touch ? 'erp-fsheet__presets' : 'erp-foptions__list'}>
      {presets.map((preset) => {
        const [from, to] = preset.value.map((date) => date.format(API_DATE_FORMAT)) as [
          string,
          string,
        ];
        return (
          <button
            key={preset.label}
            type="button"
            aria-pressed={preset === active}
            className={touch ? 'erp-fsheet__preset' : 'erp-foptions__item'}
            onClick={() => onPick(from, to)}
          >
            <span>{preset.label}</span>
            {!touch &&
              (preset === active ? (
                <AppIcon name="check" />
              ) : (
                <span className="erp-cell-sub">
                  {from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`}
                </span>
              ))}
          </button>
        );
      })}
    </div>
  );
}
