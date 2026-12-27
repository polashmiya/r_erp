import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { supplierAttachments, useSaveSupplier } from '../api';
import { SUPPLIER_CREATE, SUPPLIER_PROFILE_LOCATION, supplierEditPath } from '../constants';
import { NEW_SUPPLIER, toSupplierCopy, toSupplierValues } from '../request';
import type { SupplierDto, SupplierFormValues } from '../types';
import { BankFields } from './BankFields';
import { SupplierBasicFields, SupplierContactFields } from './SupplierIdentityFields';
import { ProfileForm } from './ProfileForm';
import { SupplierPaymentFields, SupplierTaxFields } from './SupplierTermsFields';

export function SupplierForm({ row, copyOf }: { row?: SupplierDto; copyOf?: SupplierDto }) {
  const { t } = useTranslation();
  const [form] = Form.useForm<SupplierFormValues>();
  const save = useSaveSupplier();
  const saved = row ?? copyOf;

  const onSave = async (values: SupplierFormValues) => {
    const { SupplierId, SupplierName, SupplierCode } = await save.mutateAsync({ row, values });
    return { id: SupplierId, name: `${SupplierName} · ${SupplierCode}` };
  };

  return (
    <ProfileForm<SupplierFormValues>
      form={form}
      initialValues={row ? toSupplierValues(row) : copyOf ? toSupplierCopy(copyOf) : NEW_SUPPLIER}
      title={
        row ? t('party.editTitle', { name: row.SupplierName }) : t('supplierProfile.createTitle')
      }
      location={SUPPLIER_PROFILE_LOCATION}
      createPath={SUPPLIER_CREATE}
      editPath={supplierEditPath}
      id={row?.SupplierId}
      saving={save.isPending}
      onSave={onSave}
      attachments={supplierAttachments}
      attachmentsHint={t('supplierProfile.attachmentsText')}
      sections={[
        { key: 'basic', content: <SupplierBasicFields row={row} saved={saved} /> },
        { key: 'contact', content: <SupplierContactFields row={row} /> },
        { key: 'payment', content: <SupplierPaymentFields row={row} saved={saved} /> },
        { key: 'bank', content: <BankFields saved={saved} /> },
        { key: 'tax', content: <SupplierTaxFields /> },
      ]}
    />
  );
}
