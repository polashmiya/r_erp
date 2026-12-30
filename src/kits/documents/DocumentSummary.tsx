import { Form } from 'antd';
import { useBranchOptions, useWarehouseOptions, type LookupItem } from '@/kits/lookups';
import { formatDate } from '@/shared/utils';
import { usePickedSupplier } from './api';

const labelOf = (items: LookupItem[] | undefined, id?: number) =>
  items?.find((item) => item.value === id)?.label;

export function DocumentSummary({ supplierName }: { supplierName?: string }) {
  const form = Form.useFormInstance();
  const branchId = Form.useWatch('BranchId', form);
  const warehouseId = Form.useWatch('WarehouseId', form);
  const { supplier } = usePickedSupplier(Form.useWatch('SupplierId', form));
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(branchId);
  const date = Form.useWatch('TransactionDate', form);

  return [
    supplier?.SupplierName ?? supplierName,
    date && formatDate(date),
    labelOf(branches.data, branchId),
    labelOf(warehouses.data, warehouseId),
    Form.useWatch('ChallanNo', form),
  ]
    .filter(Boolean)
    .join(' · ');
}
