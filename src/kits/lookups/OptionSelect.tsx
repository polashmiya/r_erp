import { Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/shared/api';
import { AppSelect, type AppSelectProps } from '@/shared/ui';

export interface LookupItem {
  value: number;
  label: string;
}

export interface OptionSource {
  data?: LookupItem[];
  isFetching: boolean;
  isError: boolean;
  error: ApiError | null;
}

export interface OptionSelectProps extends Omit<
  AppSelectProps<LookupItem>,
  'options' | 'loading' | 'showSearch' | 'optionFilterProp' | 'notFoundContent'
> {
  source: OptionSource;
  waitingFor?: string;
}

export function OptionSelect({ source, waitingFor, disabled, ...props }: OptionSelectProps) {
  const { t } = useTranslation();
  const empty = source.isError ? source.error?.message || t('lookup.failed') : t('field.noMatches');

  return (
    <AppSelect<LookupItem>
      allowClear
      {...props}
      showSearch
      optionFilterProp="label"
      options={source.data}
      loading={source.isFetching}
      disabled={disabled || !!waitingFor}
      placeholder={waitingFor ?? props.placeholder ?? t('lookup.select')}
      notFoundContent={source.isFetching ? <Spin size="small" /> : empty}
    />
  );
}
