import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { useItemSupplyTypeOptions, useVatOptions } from '../api';
import { SALES_SETUPS } from '../constants';
import type { ItemFieldsProps } from './ItemBasicFields';

export function ItemVatFields({ saved }: ItemFieldsProps) {
  const { t } = useTranslation();
  const supplyTypes = useItemSupplyTypeOptions();
  const vats = useVatOptions();

  return (
    <FieldSection title={t('itemProfile.sectionVat')} columns={2}>
      <Field name="PurchaseSupplyTypeId" label={t('itemProfile.purchaseSupplyType')}>
        <OptionSelect
          source={withSaved(
            supplyTypes,
            saved?.PurchaseSupplyTypeId,
            saved?.PurchaseSupplyTypeName,
          )}
        />
      </Field>
      <Field name="PurchaseVatId" label={t('itemProfile.purchaseVat')}>
        <OptionSelect source={withSaved(vats, saved?.PurchaseVatId, saved?.PurchaseVatName)} />
      </Field>
      <Field name="SalesSupplyTypeId" label={t('itemProfile.salesSupplyType')}>
        <OptionSelect
          source={withSaved(supplyTypes, saved?.SalesSupplyTypeId, saved?.SalesSupplyTypeName)}
        />
      </Field>
      <Field name="SalesVatId" label={t('itemProfile.salesVat')}>
        <OptionSelect source={withSaved(vats, saved?.SalesVatId, saved?.SalesVatName)} />
      </Field>
    </FieldSection>
  );
}

export function ItemSalesFields({ row }: ItemFieldsProps) {
  const { t } = useTranslation();

  return (
    <FieldSection title={t('itemProfile.sectionSales')} columns={2}>
      <Field name="SalesSetup" label={t('itemProfile.salesSetup')} className="erp-field-span-2">
        <Segmented
          options={SALES_SETUPS.map((value) => ({
            value,
            label: t(`itemProfile.setup_${value}`),
          }))}
        />
      </Field>
      <Field name="IsSaleAble" label={t('itemProfile.canSell')}>
        <FieldInput dataType="boolean" disabled={row?.IsDesignManaged} />
      </Field>
      <Field name="IsPurchase" label={t('itemProfile.canBuy')}>
        <FieldInput dataType="boolean" />
      </Field>
    </FieldSection>
  );
}
