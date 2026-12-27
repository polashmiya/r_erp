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
import { customerGroupApi } from '../api';
import {
  CUSTOMER_GROUP_EXPORT_FILE,
  CUSTOMER_GROUP_LOCATION,
  CUSTOMER_GROUP_NAME_LENGTH,
} from '../constants';
import type { CustomerGroupDto, CustomerGroupFormValues } from '../types';

const NO_FILTERS: ListFilters = {};

const customerGroupRecord: MasterRecord<CustomerGroupDto> = {
  id: (row) => row.GroupId,
  name: (row) => row.GroupName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function CustomerGroupPage() {
  const { t } = useTranslation();
  const list = useListState<ListFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const [form] = Form.useForm<CustomerGroupFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerGroupDto>();
  const initialValues = useMemo(() => ({ GroupName: editing?.GroupName ?? '' }), [editing]);
  const name = t('customerGroup.fieldName');

  const openForm = (row?: CustomerGroupDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<CustomerGroupDto> = [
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
      key: 'customers',
      title: t('customerGroup.colCustomers'),
      align: 'end',
      render: (_value, row) => formatNumber(row.CustomerCount),
    },
    {
      key: 'createdAt',
      title: t('customerGroup.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('customerGroup.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<CustomerGroupDto>[] = [
    { header: name, value: (row) => row.GroupName },
    { header: t('customerGroup.colCustomers'), value: (row) => row.CustomerCount },
    { header: t('customerGroup.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('customerGroup.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<CustomerGroupDto>
        location={CUSTOMER_GROUP_LOCATION}
        api={customerGroupApi}
        record={customerGroupRecord}
        list={list}
        title={t('customerGroup.title')}
        subtitle={t('customerGroup.subtitle')}
        newLabel={t('customerGroup.new')}
        search={{
          label: t('customerGroup.searchLabel'),
          placeholder: t('customerGroup.searchPlaceholder'),
        }}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={CUSTOMER_GROUP_EXPORT_FILE}
        empty={{ title: t('customerGroup.emptyTitle'), description: t('customerGroup.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<CustomerGroupDto, CustomerGroupFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('customerGroup.editTitle', { name: editing.GroupName })
            : t('customerGroup.createTitle')
        }
        subtitle={t('customerGroup.formSubtitle')}
        form={form}
        api={customerGroupApi}
        record={customerGroupRecord}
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
            placeholder={t('customerGroup.namePlaceholder')}
            maxLength={CUSTOMER_GROUP_NAME_LENGTH}
            autoFocus
          />
        </Field>
      </MasterFormModal>
    </>
  );
}
