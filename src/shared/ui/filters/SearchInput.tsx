import { Input, type InputRef } from 'antd';
import type { Ref } from 'react';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  placeholder?: string;
  label: string;
  shortcut?: string;
  ref?: Ref<InputRef>;
}

export function SearchInput({
  value,
  onChange,
  onEnter,
  placeholder,
  label,
  shortcut,
  ref,
}: SearchInputProps) {
  return (
    <Input
      ref={ref}
      allowClear

      enterKeyHint="search"
      className="erp-search"
      prefix={<AppIcon name="search" />}
      suffix={
        shortcut && (
          <kbd className="erp-kbd" aria-hidden="true">
            {shortcut}
          </kbd>
        )
      }
      placeholder={placeholder}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onPressEnter={onEnter}
      onKeyDown={(event) => event.key === 'Escape' && onChange('')}
    />
  );
}
