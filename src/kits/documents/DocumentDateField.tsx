import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { Field, FieldInput } from '@/shared/ui';
import { useRequired } from './useRequired';

export function DocumentDateField({
  name = 'TransactionDate',
  label = 'document.date',
  futureDays = 0,
}: {
  name?: string;
  label?: string;
  futureDays?: 0 | 1;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  return (
    <Field
      name={name}
      label={t(label)}
      rules={[
        ...required(label),
        {
          validator: (_rule, value?: string) =>
            value && dayjs(value).isAfter(dayjs().add(futureDays, 'day'), 'day')
              ? Promise.reject(
                  new Error(t(futureDays ? 'document.afterTomorrow' : 'document.futureDate')),
                )
              : Promise.resolve(),
        },
      ]}
    >
      <FieldInput dataType="date" />
    </Field>
  );
}
