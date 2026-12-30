import { DatePicker, InputNumber } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import type { ListFilters } from '@/shared/hooks/useStagedFilters';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { API_DATE_FORMAT, DATE_FORMAT, formatDate } from '@/shared/utils/format';
import { useDatePresets } from './date-presets';
import { presetOf, valuesOf } from './filter-text';
import { OptionList } from './OptionList';
import type { FilterOption, FilterPartProps } from './types';

function DateInput({
  label,
  value,
  touch,
  onChange,
}: {
  label: string;
  value: string | null;
  touch?: boolean;
  onChange: (value: string | null) => void;
}) {
  return (
    <label className="erp-fpanel__field">
      <span>{label}</span>
      <DatePicker
        className="erp-w-full"
        aria-label={label}
        placeholder={label}
        value={value ? dayjs(value) : null}
        format={DATE_FORMAT}
        inputReadOnly={touch}
        {...(!touch && { suffix: null })}
        onChange={(date) => onChange(date ? date.format(API_DATE_FORMAT) : null)}
      />
    </label>
  );
}

function NumberInput({
  label,
  value,
  autoFocus,
  onChange,
}: {
  label: string;
  value: string | null;
  autoFocus?: boolean;
  onChange: (value: string | null) => void;
}) {
  return (
    <label className="erp-fpanel__field">
      <span>{label}</span>
      <InputNumber<number>
        autoFocus={autoFocus}
        className="erp-number"
        controls={false}
        aria-label={label}
        value={value === null ? null : Number(value)}
        onChange={(next) => onChange(next === null ? null : String(next))}
      />
    </label>
  );
}

export function FilterInput<F extends ListFilters>({
  filter,
  state,
  name = filter.key,
  label = filter.label,
  touch,
  autoFocus,
}: FilterPartProps<F> & {
  name?: FilterPartProps<F>['filter']['key'];
  label?: string;
  touch?: boolean;
  autoFocus?: boolean;
}) {
  const props = {
    label,
    value: state.draft[name] ?? null,
    onChange: (value: string | null) =>
      state.setFilter(name, value as F[typeof name], filter.clears),
  };
  return filter.type === 'date' || filter.type === 'dateRange' ? (
    <DateInput {...props} touch={touch} />
  ) : (
    <NumberInput {...props} autoFocus={autoFocus} />
  );
}

export function DatePresets<F extends ListFilters>({
  filter,
  state,
  touch,
}: FilterPartProps<F> & { touch?: boolean }) {
  const presets = useDatePresets();
  const { key, toKey = key } = filter;
  const active = presetOf(presets, state.draft[key] ?? null, state.draft[toKey] ?? null);

  return (
    <div className={touch ? 'erp-fsheet__presets' : 'erp-foptions__list'}>
      {presets.map((preset) => {
        const [from, to] = preset.value.map((date) => date.format(API_DATE_FORMAT));
        const pick = () => {
          state.setFilter(key, from as F[typeof key]);
          state.setFilter(toKey, to as F[typeof toKey]);
        };
        return (
          <button
            key={preset.label}
            type="button"
            aria-pressed={preset === active}
            className={touch ? 'erp-fsheet__preset' : 'erp-foptions__item'}
            onClick={pick}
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

export function FilterPanel<F extends ListFilters>({
  filter,
  state,
  onPick,
}: FilterPartProps<F> & { onPick: (option: FilterOption) => void }) {
  const { t } = useTranslation();
  const { key, toKey, label, type = 'options' } = filter;

  if (type === 'options') {
    const chosen = valuesOf(filter, state.draft);
    const pick = (option: FilterOption) => {
      const others = chosen.filter((value) => value !== option.value);
      const added = others.length === chosen.length ? [option.value] : [];
      const next = [...(filter.multiple ? others : []), ...added].join(',') || null;
      state.setFilter(key, next as F[typeof key], filter.clears);
      onPick(option);
    };
    return (
      <OptionList
        label={label}
        options={filter.options}
        useOptions={filter.useOptions}
        chosen={chosen}
        onPick={pick}
      />
    );
  }

  if (!toKey) return <FilterInput filter={filter} state={state} autoFocus />;

  return (
    <div className="erp-fpanel">
      {type === 'dateRange' && <DatePresets filter={filter} state={state} />}
      <div className="erp-fpanel__range">
        <FilterInput filter={filter} state={state} label={t('filter.from')} />
        <FilterInput filter={filter} state={state} name={toKey} label={t('filter.to')} />
      </div>
    </div>
  );
}
