import { Input, Spin } from 'antd';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import type { FilterOption, FilterOptions } from './types';

const FIND_FROM = 8;

export interface OptionListProps {
  label: string;
  options?: FilterOption[];
  useOptions?: (term: string) => FilterOptions;
  chosen: string[];
  canFind?: boolean;
  loading?: boolean;
  error?: ReactNode;
  onSearch?: (term: string) => void;
  onPick: (option: FilterOption) => void;
}

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('input, [role="option"]')];
  stops[stops.indexOf(document.activeElement as HTMLElement) + step]?.focus();
}

function Options({
  label,
  chosen,
  onPick,
  found,
  term,
  onTerm,
  canFind,
}: Pick<OptionListProps, 'label' | 'chosen' | 'onPick'> & {
  found: FilterOptions;
  term: string;
  onTerm: (term: string) => void;
  canFind: boolean;
}) {
  const { t } = useTranslation();
  const { options, loading, error } = found;
  const first = options.find((option) => !option.disabled);

  return (
    <div className="erp-foptions" onKeyDown={moveFocus}>
      {canFind && (
        <Input
          autoFocus
          allowClear
          prefix={<AppIcon name="search" />}
          aria-label={t('filter.findIn', { label })}
          placeholder={t('filter.find')}
          value={term}
          onChange={(event) => onTerm(event.target.value)}
          onPressEnter={() => term.trim() && first && onPick(first)}
        />
      )}
      <div role="listbox" aria-label={label} aria-busy={loading} className="erp-foptions__list">
        {options.map((option) => {
          const selected = chosen.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={selected}
              disabled={option.disabled}
              className="erp-foptions__item"
              onClick={() => onPick(option)}
            >
              <span>
                {option.label}
                {option.detail && <span className="erp-foptions__detail">{option.detail}</span>}
              </span>
              {selected && <AppIcon name="check" />}
            </button>
          );
        })}
        {!options.length && (
          <div className="erp-foptions__empty">
            {loading ? <Spin size="small" /> : error || t('field.noMatches')}
          </div>
        )}
      </div>
    </div>
  );
}

function LocalOptions({
  options = [],
  canFind = options.length >= FIND_FROM,
  loading,
  error,
  onSearch,
  ...props
}: OptionListProps) {
  const [term, setTerm] = useState('');
  const text = onSearch ? '' : term.trim().toLowerCase();
  const shown = text
    ? options.filter(({ label, detail }) =>
        [label, detail].some(
          (part) => typeof part === 'string' && part.toLowerCase().includes(text),
        ),
      )
    : options;
  return (
    <Options
      {...props}
      found={{ options: shown, loading, error }}
      term={term}
      onTerm={(next) => {
        setTerm(next);
        onSearch?.(next);
      }}
      canFind={canFind}
    />
  );
}

function SearchedOptions({
  useOptions,
  ...props
}: OptionListProps & Required<Pick<OptionListProps, 'useOptions'>>) {
  const [term, setTerm] = useState('');
  const found = useOptions(useDebouncedValue(term.trim()));
  return <Options {...props} found={found} term={term} onTerm={setTerm} canFind />;
}

export function OptionList({ useOptions, ...props }: OptionListProps) {
  return useOptions ? (
    <SearchedOptions {...props} useOptions={useOptions} />
  ) : (
    <LocalOptions {...props} />
  );
}
