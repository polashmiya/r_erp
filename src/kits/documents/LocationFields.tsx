import { Form } from 'antd';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { OptionSelect, useBranchOptions, useWarehouseOptions, withSaved } from '@/kits/lookups';
import { Field } from '@/shared/ui';
import type { SavedLocation } from './types';
import { useRequired } from './useRequired';

export function LocationFields({
  saved,
  disabled,
  onChange,
}: {
  saved?: SavedLocation;
  disabled?: boolean;
  onChange?: () => void;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance();
  const branchId = Form.useWatch('BranchId', form);
  const warehouseId = Form.useWatch('WarehouseId', form);
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const onlyBranch = branches.data?.length === 1 ? branches.data[0]!.value : undefined;
  const onlyWarehouse = warehouses.data?.length === 1 ? warehouses.data[0]!.value : undefined;

  useEffect(() => {
    if (!branchId && onlyBranch) form.setFieldValue('BranchId', onlyBranch);
  }, [branchId, onlyBranch, form]);

  useEffect(() => {
    if (!warehouseId && onlyWarehouse) form.setFieldValue('WarehouseId', onlyWarehouse);
  }, [warehouseId, onlyWarehouse, form]);

  return (
    <>
      <Field name="BranchId" label={t('document.branch')} rules={required('document.branch')}>
        <OptionSelect
          source={withSaved(branches, saved?.BranchId, saved?.BranchName)}
          disabled={disabled}
          onChange={() => {
            form.setFieldValue('WarehouseId', undefined);
            onChange?.();
          }}
        />
      </Field>
      <Field
        name="WarehouseId"
        label={t('document.warehouse')}
        rules={required('document.warehouse')}
      >
        <OptionSelect
          source={
            branchId === saved?.BranchId
              ? withSaved(warehouses, saved?.WarehouseId, saved?.WarehouseName)
              : warehouses
          }
          disabled={disabled}
          waitingFor={branchId ? undefined : t('document.branchFirst')}
          onChange={onChange}
        />
      </Field>
    </>
  );
}
