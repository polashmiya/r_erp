import { Form, type TableColumnsType } from 'antd';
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
import { useBu } from '@/shared/session';
import { InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { departmentApi } from '../api';
import { DepartmentFormFields } from '../components/DepartmentFormFields';
import { DEPARTMENT_EXPORT_FILE, DEPARTMENT_LOCATION } from '../constants';
import type { DepartmentDto, DepartmentFormValues } from '../types';

const NO_FILTERS: ListFilters = {};

const NEW_VALUES: DepartmentFormValues = { DepartmentCode: '', DepartmentName: '' };

const departmentRecord: MasterRecord<DepartmentDto> = {
  id: (row) => row.DepartmentID,
  name: (row) => row.DepartmentName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function DepartmentPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<ListFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const [form] = Form.useForm<DepartmentFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DepartmentDto>();

  const initialValues = useMemo<DepartmentFormValues>(
    () =>
      editing
        ? { DepartmentCode: editing.DepartmentCode, DepartmentName: editing.DepartmentName }
        : NEW_VALUES,
    [editing],
  );

  const openForm = (row?: DepartmentDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<DepartmentDto> = [
    {
      key: 'name',
      title: t('department.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.DepartmentName} index={row.DepartmentID} />}
          title={<span className="erp-master-name">{row.DepartmentName}</span>}
        />
      ),
    },
    {
      key: 'code',
      title: t('department.fieldCode'),
      render: (_value, row) => <SoftTag>{row.DepartmentCode}</SoftTag>,
    },
    {
      key: 'categories',
      title: t('department.colCategories'),
      align: 'end',
      render: (_value, row) => formatNumber(row.CategoryCount),
    },
    {
      key: 'items',
      title: t('department.colItems'),
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('department.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('department.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<DepartmentDto>[] = [
    { header: t('department.fieldName'), value: (row) => row.DepartmentName },
    { header: t('department.fieldCode'), value: (row) => row.DepartmentCode },
    { header: t('department.colCategories'), value: (row) => row.CategoryCount },
    { header: t('department.colItems'), value: (row) => row.ItemCount },
    { header: t('department.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('department.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<DepartmentDto>
        location={DEPARTMENT_LOCATION}
        api={departmentApi}
        record={departmentRecord}
        list={list}
        title={t('department.title')}
        subtitle={t('department.subtitle')}
        newLabel={t('department.new')}
        search={{
          label: t('department.searchLabel'),
          placeholder: t('department.searchPlaceholder'),
        }}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={DEPARTMENT_EXPORT_FILE}
        empty={{ title: t('department.emptyTitle'), description: t('department.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<DepartmentDto, DepartmentFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('department.editTitle', { code: editing.DepartmentCode })
            : t('department.createTitle')
        }
        subtitle={t('department.formSubtitle', { unit: bu.name })}
        form={form}
        api={departmentApi}
        record={departmentRecord}
        row={editing}
        initialValues={initialValues}
      >
        <DepartmentFormFields editing={!!editing} />
      </MasterFormModal>
    </>
  );
}
