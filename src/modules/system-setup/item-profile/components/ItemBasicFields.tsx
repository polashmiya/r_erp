import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { TextField } from '@/modules/system-setup/supplier-profile/components/TextField';
import {
  NO_SPACE_PATTERN,
  PROFILE_MAX_LENGTH,
} from '@/modules/system-setup/supplier-profile/constants';
import { Field, FieldInput, FieldSection, ImageDrop, LookupSelect } from '@/shared/ui';
import { useMasterItemSearch, useSupplierOptions } from '../api';
import type { ItemDto, ItemFormValues } from '../types';

export interface ItemFieldsProps {
  row?: ItemDto;
  saved?: ItemDto;
  locked?: string;
}

export function ItemBasicFields({ row, saved, locked }: ItemFieldsProps) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ItemFormValues>();
  const auto = Form.useWatch('IsAutoBarcode', form);
  const isChild = Form.useWatch('IsChildItem', form);
  const suppliers = useSupplierOptions();
  const searchItems = useMasterItemSearch(row?.ItemId);
  const legacyBarcode = !!row && !NO_SPACE_PATTERN.test(row.BarCode);
  const masterItem = t('itemProfile.masterItem');

  const findMasterItems = async (search: string) => {
    const options = await searchItems(search);
    const value = String(saved?.MasterItemId);
    return !saved?.MasterItemId || options.some((option) => option.value === value)
      ? options
      : [{ value, label: saved.MasterItemName ?? value }, ...options];
  };

  return (
    <FieldSection title={t('itemProfile.sectionBasic')} columns={2}>
      <TextField
        name="ItemName"
        label={t('itemProfile.name')}
        max={PROFILE_MAX_LENGTH.name}
        placeholder={t('itemProfile.namePlaceholder')}
        disabled={!!locked}
        required
        autoFocus
      />
      <TextField
        name="BarCode"
        label={t('itemProfile.barcode')}
        max={PROFILE_MAX_LENGTH.code}
        pattern={legacyBarcode ? undefined : NO_SPACE_PATTERN}
        placeholder={t(auto ? 'itemProfile.barcodeAuto' : 'itemProfile.barcodePlaceholder')}
        extra={row ? t('itemProfile.codeText', { code: row.ItemCode }) : t('itemProfile.codeHint')}
        disabled={auto || !!locked}
        required={!auto}
      />
      {!row && (
        <Field
          name="IsAutoBarcode"
          label={t('itemProfile.autoBarcode')}
          extra={t('itemProfile.autoBarcodeHint')}
        >
          <FieldInput
            dataType="boolean"
            onChange={() => form.setFields([{ name: 'BarCode', value: '', errors: [] }])}
          />
        </Field>
      )}
      <Field name="SupplierId" label={t('itemProfile.supplier')}>
        <OptionSelect
          source={withSaved(suppliers, saved?.SupplierId, saved?.SupplierName.trim())}
        />
      </Field>
      <Field name="IsActive" label={t('party.active')} extra={t('itemProfile.activeHint')}>
        <FieldInput dataType="boolean" disabled={!!locked} />
      </Field>
      <Field
        name="IsChildItem"
        label={t('itemProfile.isChild')}
        extra={t('itemProfile.isChildHint')}
      >
        <FieldInput dataType="boolean" disabled={!!locked} />
      </Field>
      {isChild && (
        <Field
          name="masterItem"
          label={masterItem}
          rules={[{ required: true, message: t('field.required', { label: masterItem }) }]}
        >
          <LookupSelect fetchOptions={findMasterItems} disabled={!!locked} />
        </Field>
      )}
      <Field name="image" label={t('itemProfile.image')} className="erp-field-span-2">
        <ImageDrop hint={t('itemProfile.imageHint')} disabled={row?.IsDesignManaged} />
      </Field>
      <TextField name="Notes" label={t('itemProfile.notes')} multiline />
    </FieldSection>
  );
}
