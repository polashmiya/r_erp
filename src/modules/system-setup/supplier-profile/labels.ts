import { useTranslation } from 'react-i18next';
import type { SupplierDto } from './types';

export function usePaymentLabel() {
  const { t } = useTranslation();
  return (name: string) => name && t(`supplierProfile.payment${name}`, { defaultValue: name });
}

export function useSupplierTypes() {
  const { t } = useTranslation();
  return (row: Pick<SupplierDto, 'IsVatRegistered' | 'IsForeign' | 'IsAnonymous'>) => [
    ...(row.IsVatRegistered ? [t('supplierProfile.type_vat')] : []),
    ...(row.IsForeign ? [t('supplierProfile.type_foreign')] : []),
    ...(row.IsAnonymous ? [t('supplierProfile.type_anonymous')] : []),
  ];
}
