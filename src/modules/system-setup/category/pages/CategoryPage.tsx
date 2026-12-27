import { Form, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toFilterOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterFormModal,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useDepartmentOptions } from '@/modules/system-setup/department/api';
import { useListState } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { categoryApi } from '../api';
import { CategoryFormFields } from '../components/CategoryFormFields';
import { CATEGORY_EXPORT_FILE, CATEGORY_LOCATION } from '../constants';
import type { CategoryDto, CategoryFormValues } from '../types';

type CategoryFilters = { departmentId: string | null };

const NO_FILTERS: CategoryFilters = { departmentId: null };

const categoryRecord: MasterRecord<CategoryDto> = {
  id: (row) => row.CategoryID,
  name: (row) => row.CategoryName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function CategoryPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<CategoryFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const departments = useDepartmentOptions();
  const [form] = Form.useForm<CategoryFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDto>();
  const departmentId = editing?.DepartmentID ?? (Number(list.filters.departmentId) || undefined);

  const initialValues = useMemo<Partial<CategoryFormValues>>(
    () => ({
      DepartmentID: departmentId,
      CategoryName: editing?.CategoryName ?? '',
      CategoryCode: editing?.CategoryCode ?? '',
    }),
    [editing, departmentId],
  );

  const openForm = (row?: CategoryDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<CategoryDto> = [
    {
      key: 'name',
      title: t('category.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.CategoryName} index={row.CategoryID} />}
          title={<span className="erp-master-name">{row.CategoryName}</span>}
        />
      ),
    },
    {
      key: 'code',
      title: t('category.fieldCode'),
      render: (_value, row) => <SoftTag>{row.CategoryCode}</SoftTag>,
    },
    { key: 'department', title: t('category.fieldDepartment'), dataIndex: 'DepartmentName' },
    {
      key: 'subCategories',
      title: t('category.colSubCategories'),
      align: 'end',
      render: (_value, row) => formatNumber(row.SubCategoryCount),
    },
    {
      key: 'items',
      title: t('category.colItems'),
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('category.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('category.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<CategoryDto>[] = [
    { header: t('category.fieldName'), value: (row) => row.CategoryName },
    { header: t('category.fieldCode'), value: (row) => row.CategoryCode },
    { header: t('category.fieldDepartment'), value: (row) => row.DepartmentName },
    { header: t('category.colSubCategories'), value: (row) => row.SubCategoryCount },
    { header: t('category.colItems'), value: (row) => row.ItemCount },
    { header: t('category.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('category.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<CategoryDto, CategoryFilters>
        location={CATEGORY_LOCATION}
        api={categoryApi}
        record={categoryRecord}
        list={list}
        title={t('category.title')}
        subtitle={t('category.subtitle')}
        newLabel={t('category.new')}
        search={{
          label: t('category.searchLabel'),
          placeholder: t('category.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'departmentId',
            label: t('category.fieldDepartment'),
            options: toFilterOptions(departments.data),
          },
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={CATEGORY_EXPORT_FILE}
        empty={{ title: t('category.emptyTitle'), description: t('category.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<CategoryDto, CategoryFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('category.editTitle', { code: editing.CategoryCode })
            : t('category.createTitle')
        }
        subtitle={t('category.formSubtitle', { unit: bu.name })}
        form={form}
        api={categoryApi}
        record={categoryRecord}
        row={editing}
        initialValues={initialValues}
      >
        <CategoryFormFields
          editing={!!editing}
          department={editing && { value: editing.DepartmentID, label: editing.DepartmentName }}
        />
      </MasterFormModal>
    </>
  );
}
