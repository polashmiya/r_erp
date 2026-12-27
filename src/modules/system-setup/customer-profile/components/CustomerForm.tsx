import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { BankFields } from '@/modules/system-setup/supplier-profile/components/BankFields';
import { ProfileForm } from '@/modules/system-setup/supplier-profile/components/ProfileForm';
import { customerAttachments, useSaveCustomer } from '../api';
import { CUSTOMER_CREATE, CUSTOMER_PROFILE_LOCATION, customerEditPath } from '../constants';
import { NEW_CUSTOMER, toCustomerValues } from '../request';
import type { CustomerDto, CustomerFormValues } from '../types';
import { CustomerBasicFields, CustomerContactFields } from './CustomerIdentityFields';
import { CustomerPersonalFields } from './CustomerPersonalFields';
import { CustomerTaxFields, CustomerTermsFields } from './CustomerTermsFields';

export type CustomerDefaults = Pick<CustomerFormValues, 'OfficeId' | 'PointOfferId'>;

export function CustomerForm({
  row,
  defaults,
}: {
  row?: CustomerDto;
  defaults?: CustomerDefaults;
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm<CustomerFormValues>();
  const save = useSaveCustomer();

  const onSave = async (values: CustomerFormValues) => {
    const { CustomerId, CustomerName, CustomerCode } = await save.mutateAsync({ row, values });
    return { id: CustomerId, name: `${CustomerName} · ${CustomerCode}` };
  };

  return (
    <ProfileForm<CustomerFormValues>
      form={form}
      initialValues={row ? toCustomerValues(row) : { ...NEW_CUSTOMER, ...defaults }}
      title={
        row ? t('party.editTitle', { name: row.CustomerName }) : t('customerProfile.createTitle')
      }
      location={CUSTOMER_PROFILE_LOCATION}
      createPath={CUSTOMER_CREATE}
      editPath={customerEditPath}
      id={row?.CustomerId}
      saving={save.isPending}
      onSave={onSave}
      attachments={customerAttachments}
      attachmentsHint={t('customerProfile.attachmentsText')}
      sections={[
        { key: 'basic', content: <CustomerBasicFields row={row} /> },
        { key: 'contact', content: <CustomerContactFields row={row} /> },
        { key: 'terms', content: <CustomerTermsFields row={row} /> },
        { key: 'personal', content: <CustomerPersonalFields /> },
        { key: 'bank', content: <BankFields saved={row} /> },
        { key: 'tax', content: <CustomerTaxFields /> },
      ]}
    />
  );
}
