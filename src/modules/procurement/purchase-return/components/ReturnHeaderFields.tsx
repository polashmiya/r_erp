import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  DocumentDateField,
  LocationFields,
  SupplierSelect,
  useRequired,
  VAT_MODES,
} from '@/kits/documents';
import { AppSelect, Field, FieldSection } from '@/shared/ui';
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
      <Field
        wide
        name="SupplierId"
        label={t('document.supplier')}
        rules={required('document.supplier')}
      >
        <SupplierSelect savedName={saved?.SupplierName} disabled={locked} onPick={forgetLines} />
      </Field>
      <DocumentDateField />
      <LocationFields saved={saved} disabled={locked} onChange={forgetLines} />
      {!withGrn && (
        <Field name="VatMode" label={t('document.vatMode')}>
          <AppSelect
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
