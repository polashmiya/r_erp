import { Form, Input, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MASTER_PAGE_SIZE,
  MasterFormModal,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState, type ListFilters } from '@/shared/hooks';
import { Field, InitialsTile, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { supplierGroupApi } from '../api';
import {
  SUPPLIER_GROUP_EXPORT_FILE,
  SUPPLIER_GROUP_LOCATION,
  SUPPLIER_GROUP_NAME_LENGTH,
} from '../constants';
import type { SupplierGroupDto, SupplierGroupFormValues } from '../types';

const NO_FILTERS: ListFilters = {};

const supplierGroupRecord: MasterRecord<SupplierGroupDto> = {
  id: (row) => row.GroupId,
  name: (row) => row.GroupName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function SupplierGroupPage() {
  const { t } = useTranslation();
  const list = useListState<ListFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const [form] = Form.useForm<SupplierGroupFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierGroupDto>();
  const initialValues = useMemo(() => ({ GroupName: editing?.GroupName ?? '' }), [editing]);
  const name = t('supplierGroup.fieldName');

  const openForm = (row?: SupplierGroupDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<SupplierGroupDto> = [
    {
      key: 'name',
      title: name,
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.GroupName} index={row.GroupId} />}
          title={<span className="erp-master-name">{row.GroupName}</span>}
        />
      ),
    },
    {
      key: 'suppliers',
      title: t('supplierGroup.colSuppliers'),
      align: 'end',
      render: (_value, row) => formatNumber(row.SupplierCount),
    },
    {
      key: 'createdAt',
      title: t('supplierGroup.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('supplierGroup.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<SupplierGroupDto>[] = [
    { header: name, value: (row) => row.GroupName },
    { header: t('supplierGroup.colSuppliers'), value: (row) => row.SupplierCount },
    { header: t('supplierGroup.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('supplierGroup.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<SupplierGroupDto>
        location={SUPPLIER_GROUP_LOCATION}
        api={supplierGroupApi}
        record={supplierGroupRecord}
        list={list}
        title={t('supplierGroup.title')}
        subtitle={t('supplierGroup.subtitle')}
        newLabel={t('supplierGroup.new')}
        search={{
          label: t('supplierGroup.searchLabel'),
          placeholder: t('supplierGroup.searchPlaceholder'),
        }}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={SUPPLIER_GROUP_EXPORT_FILE}
        empty={{ title: t('supplierGroup.emptyTitle'), description: t('supplierGroup.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<SupplierGroupDto, SupplierGroupFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('supplierGroup.editTitle', { name: editing.GroupName })
            : t('supplierGroup.createTitle')
        }
        subtitle={t('supplierGroup.formSubtitle')}
        form={form}
        api={supplierGroupApi}
        record={supplierGroupRecord}
        row={editing}
        initialValues={initialValues}
      >
        <Field
          name="GroupName"
          label={name}
          rules={[
            { required: true, whitespace: true, message: t('field.required', { label: name }) },
          ]}
        >
          <Input
            placeholder={t('supplierGroup.namePlaceholder')}
            maxLength={SUPPLIER_GROUP_NAME_LENGTH}
            autoFocus
          />
        </Field>
      </MasterFormModal>
    </>
  );
}
