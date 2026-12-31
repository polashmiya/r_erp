import { Button, Calendar, DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks/useDisclosure';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { DATE_FORMAT, MONTH_FORMAT } from '@/shared/utils/format';
import { useFieldLabel, usePhoneForm } from './phone-form';

export interface DateInputProps {
  id?: string;
  value: Dayjs | null;
  onChange: (date: Dayjs | null) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  byMonth?: boolean;
}

function DaySheet({
  open,
  label,
  value,
  allowClear,
  byMonth,
  onClose,
  onChange,
}: Omit<DateInputProps, 'id'> & { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const fieldLabel = useFieldLabel();
  const unit = byMonth ? 'month' : 'day';
  const page = byMonth ? 'year' : 'month';
  const choose = (date: Dayjs | null) => {
    onChange(date);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={label ?? fieldLabel}
      extra={
        allowClear &&
        value && (
          <Button type="link" onClick={() => choose(null)}>
            {t('filter.clearOne')}
          </Button>
        )
      }
    >
      <Calendar
        className="erp-days"
        fullscreen={false}
        mode={page}
        defaultValue={value ?? dayjs()}
        headerRender={({ value: month, onChange: show }) => (
          <div className="erp-days__head">
            <Button
              type="text"
              icon={<AppIcon name="arrow-left" />}
              aria-label={t(byMonth ? 'field.previousYear' : 'field.previousMonth')}
              onClick={() => show(month.subtract(1, page))}
            />
            <strong>{byMonth ? month.year() : month.format(MONTH_FORMAT)}</strong>
            <Button
              type="text"
              icon={<AppIcon name="right" />}
              aria-label={t(byMonth ? 'field.nextYear' : 'field.nextMonth')}
              onClick={() => show(month.add(1, page))}
            />
          </div>
        )}
        fullCellRender={(date) => (
          <span
            className={`erp-days__day${date.isSame(value, unit) ? ' is-chosen' : ''}${date.isSame(dayjs(), unit) ? ' is-today' : ''}`}
          >
            {byMonth ? date.format('MMM') : date.date()}
          </span>
        )}
        onSelect={(date, { source }) => source === (byMonth ? 'month' : 'date') && choose(date)}
      />
    </BottomSheet>
  );
}

export function DateInput({
  label,
  allowClear = true,
  byMonth,
  onChange,
  ...props
}: DateInputProps) {
  const phone = usePhoneForm();
  const sheet = useDisclosure();

  return (
    <>
      <DatePicker
        {...props}
        aria-label={label}
        allowClear={allowClear}
        picker={byMonth ? 'month' : 'date'}
        {...(phone && {
          open: false,
          inputReadOnly: true,
          allowClear: false,
          onOpenChange: (open: boolean) => open && sheet.onOpen(),
        })}
        format={byMonth ? MONTH_FORMAT : DATE_FORMAT}
        className="erp-w-full"
        onChange={(date) => onChange(date)}
      />
      {phone && (
        <DaySheet
          open={sheet.open}
          label={label}
          value={props.value}
          allowClear={allowClear}
          byMonth={byMonth}
          onClose={sheet.onClose}
          onChange={onChange}
        />
      )}
    </>
  );
}
