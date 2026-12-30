import { DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useMemo } from 'react';
import { useDatePresets } from '@/shared/ui';
import { API_DATE_FORMAT, DATE_FORMAT } from '@/shared/utils';
import { MONTH_FORMAT } from './constants';

export type Period = [from: string, to: string];

export function PeriodPicker({
  value,
  onChange,
  byMonth = false,
  ...props
}: {
  id?: string;
  'aria-label'?: string;
  value?: Period;
  onChange?: (period: Period) => void;
  byMonth?: boolean;
}) {
  const presets = useDatePresets();
  const [from, to] = value ?? [];
  const dates = useMemo(
    (): [Dayjs, Dayjs] | undefined => (from && to ? [dayjs(from), dayjs(to)] : undefined),
    [from, to],
  );
  return (
    <DatePicker.RangePicker
      {...props}
      className="erp-w-full"
      picker={byMonth ? 'month' : 'date'}
      format={byMonth ? MONTH_FORMAT : DATE_FORMAT}
      presets={byMonth ? undefined : presets}
      allowClear={false}
      value={dates}
      onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
      onChange={(picked) => {
        const [first, last] = picked ?? [];
        if (!first || !last) return;
        onChange?.([
          (byMonth ? first.startOf('month') : first).format(API_DATE_FORMAT),
          (byMonth ? last.endOf('month') : last).format(API_DATE_FORMAT),
        ]);
      }}
    />
  );
}
