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
  placeholder?: string;
  disabled?: boolean;
}

function DaySheet({
  open,
  value,
  onClose,
  onChange,
}: Pick<DateInputProps, 'value' | 'onChange'> & { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const label = useFieldLabel();
  const choose = (date: Dayjs | null) => {
    onChange(date);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={label}
      extra={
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
        defaultValue={value ?? dayjs()}
        headerRender={({ value: month, onChange: show }) => (
          <div className="erp-days__head">
            <Button
              type="text"
              icon={<AppIcon name="arrow-left" />}
              aria-label={t('field.previousMonth')}
              onClick={() => show(month.subtract(1, 'month'))}
            />
            <strong>{month.format(MONTH_FORMAT)}</strong>
            <Button
              type="text"
              icon={<AppIcon name="right" />}
              aria-label={t('field.nextMonth')}
              onClick={() => show(month.add(1, 'month'))}
            />
          </div>
        )}
        fullCellRender={(date) => (
          <span
            className={`erp-days__day${date.isSame(value, 'day') ? ' is-chosen' : ''}${date.isSame(dayjs(), 'day') ? ' is-today' : ''}`}
          >
            {date.date()}
          </span>
        )}
        onSelect={(date, { source }) => source === 'date' && choose(date)}
      />
    </BottomSheet>
  );
}

export function DateInput({ onChange, ...props }: DateInputProps) {
  const phone = usePhoneForm();
  const sheet = useDisclosure();

  return (
    <>
      <DatePicker
        {...props}
        {...(phone && {
          open: false,
          inputReadOnly: true,
          allowClear: false,
          onOpenChange: (open: boolean) => open && sheet.onOpen(),
        })}
        format={DATE_FORMAT}
        className="erp-w-full"
        onChange={(date) => onChange(date)}
      />
      {phone && (
        <DaySheet
          open={sheet.open}
          value={props.value}
          onClose={sheet.onClose}
          onChange={onChange}
        />
      )}
    </>
  );
}
