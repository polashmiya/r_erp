import type { ReactNode } from 'react';

export interface AppSelectOption {
  value: string | number;
  label: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
  options?: AppSelectOption[];
}

export const leavesOf = <Option extends AppSelectOption>(options: Option[]) =>
  options.flatMap((option) =>
    option.options
      ? option.options.map((leaf) => ({ ...leaf, detail: leaf.detail ?? option.label }) as Option)
      : option,
  );
