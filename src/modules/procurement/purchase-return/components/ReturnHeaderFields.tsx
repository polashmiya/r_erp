import { Form, Input, Select } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  LocationFields,
  SupplierSelect,
  useRequired,
  VAT_MODES,
  type VatMode,
} from '@/kits/documents';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { REASON_MAX } from '../constants';
import type { PurchaseReturnHeaderDto, ReturnFormValues } from '../types';

export function ReturnHeaderFields({
  saved,
  withGrn,
  locked,
}: {
  saved?: PurchaseReturnHeaderDto;
  withGrn: boolean;
  locked: boolean;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<ReturnFormValues>();
  const forgetLines = () => form.setFieldValue('GrnLines', []);

  return (
    <FieldSection
      title={t('purchaseReturn.sectionDetails')}
      description={locked && t('purchaseReturn.lockedHint')}
      columns={4}
    >
      <Field name="SupplierId" label={t('document.supplier')} rules={required('document.supplier')}>
        <SupplierSelect savedName={saved?.SupplierName} disabled={locked} onPick={forgetLines} />
      </Field>
      <Field
        name="TransactionDate"
        label={t('document.date')}
        rules={[
          ...required('document.date'),
          {
            validator: (_rule, value?: string) =>
              value && dayjs(value).isAfter(dayjs(), 'day')
                ? Promise.reject(new Error(t('document.futureDate')))
                : Promise.resolve(),
          },
        ]}
      >
        <FieldInput dataType="date" />
      </Field>
      <LocationFields saved={saved} disabled={locked} onChange={forgetLines} />
      {!withGrn && (
        <Field name="VatMode" label={t('document.vatMode')}>
          <Select<VatMode>
            options={VAT_MODES.map((mode) => ({
              value: mode,
              label: t(`document.vatMode_${mode}`),
            }))}
          />
        </Field>
      )}
      <Field name="ReturnReason" label={t('purchaseReturn.reason')}>
        <Input maxLength={REASON_MAX} />
      </Field>
    </FieldSection>
  );
}
