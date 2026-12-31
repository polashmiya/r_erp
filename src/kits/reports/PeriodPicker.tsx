import { DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DateInput,
  DatePresets,
  FieldGrid,
  useDatePresets,
  useFieldLabel,
  usePhoneForm,
} from '@/shared/ui';
import { API_DATE_FORMAT, DATE_FORMAT } from '@/shared/utils';
import { MONTH_FORMAT } from './constants';

export type Period = [from: string, to: string];

interface PeriodPickerProps {
  id?: string;
  'aria-label'?: string;
  value?: Period;
  onChange?: (period: Period) => void;
  byMonth?: boolean;
}

const toPeriod = (from: Dayjs, to: Dayjs, byMonth: boolean): Period => [
  (byMonth ? from.startOf('month') : from).format(API_DATE_FORMAT),
  (byMonth ? to.endOf('month') : to).format(API_DATE_FORMAT),
];

function PhonePeriod({ id, value, onChange, byMonth = false }: PeriodPickerProps) {
  const { t } = useTranslation();
  const label = useFieldLabel() ?? t('report.period');
  const [from = null, to = null] = value?.map((date) => dayjs(date)) ?? [];
  const change = (first: Dayjs, last: Dayjs) => onChange?.(toPeriod(first, last, byMonth));

  return (
    <FieldGrid>
      <DateInput
        id={id}
        label={t('filter.labelFrom', { label })}
        value={from}
        allowClear={false}
        byMonth={byMonth}
        onChange={(date) => date && change(date, to?.isAfter(date) ? to : date)}
      />
      <DateInput
        label={t('filter.labelTo', { label })}
        value={to}
        allowClear={false}
        byMonth={byMonth}
        onChange={(date) => date && change(from?.isBefore(date) ? from : date, date)}
      />
      {!byMonth && (
        <DatePresets
          touch
          from={value?.[0] ?? null}
          to={value?.[1] ?? null}
          onPick={(first, last) => onChange?.([first, last])}
        />
      )}
    </FieldGrid>
  );
}

function PeriodRange({ value, onChange, byMonth = false, ...props }: PeriodPickerProps) {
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
        if (first && last) onChange?.(toPeriod(first, last, byMonth));
      }}
    />
  );
}

export function PeriodPicker(props: PeriodPickerProps) {
  return usePhoneForm() ? <PhonePeriod {...props} /> : <PeriodRange {...props} />;
}
