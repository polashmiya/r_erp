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
import { useAllCategories } from '@/modules/system-setup/category/api';
import { useListState } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { InitialsTile, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { subCategoryApi } from '../api';
import { SubCategoryFormFields } from '../components/SubCategoryFormFields';
import { SUB_CATEGORY_EXPORT_FILE, SUB_CATEGORY_LOCATION } from '../constants';
import type { SubCategoryDto, SubCategoryFormValues } from '../types';

type SubCategoryFilters = { categoryId: string | null };

const NO_FILTERS: SubCategoryFilters = { categoryId: null };

const subCategoryRecord: MasterRecord<SubCategoryDto> = {
  id: (row) => row.SubCategoryID,
  name: (row) => row.SubCategoryName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function SubCategoryPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<SubCategoryFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const categories = useAllCategories();
  const [form] = Form.useForm<SubCategoryFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SubCategoryDto>();
  const parentId = editing?.CategoryID ?? Number(list.filters.categoryId);
  const category = categories.data?.find((row) => row.CategoryID === parentId);
  const departmentId = category?.DepartmentID;
  const categoryId = category?.CategoryID;

  const initialValues = useMemo<Partial<SubCategoryFormValues>>(
    () => ({
      DepartmentID: departmentId,
      CategoryID: categoryId,
      SubCategoryName: editing?.SubCategoryName ?? '',
    }),
    [editing, departmentId, categoryId],
  );

  const openForm = (row?: SubCategoryDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<SubCategoryDto> = [
    {
      key: 'name',
      title: t('subCategory.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.SubCategoryName} index={row.SubCategoryID} />}
          title={<span className="erp-master-name">{row.SubCategoryName}</span>}
        />
      ),
    },
    { key: 'category', title: t('subCategory.fieldCategory'), dataIndex: 'CategoryName' },
    {
      key: 'minorCategories',
      title: t('subCategory.colMinorCategories'),
      align: 'end',
      render: (_value, row) => formatNumber(row.MinorCategoryCount),
    },
    {
      key: 'items',
      title: t('subCategory.colItems'),
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('subCategory.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('subCategory.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<SubCategoryDto>[] = [
    { header: t('subCategory.fieldName'), value: (row) => row.SubCategoryName },
    { header: t('subCategory.fieldCategory'), value: (row) => row.CategoryName },
    { header: t('subCategory.colMinorCategories'), value: (row) => row.MinorCategoryCount },
    { header: t('subCategory.colItems'), value: (row) => row.ItemCount },
    { header: t('subCategory.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('subCategory.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<SubCategoryDto, SubCategoryFilters>
        location={SUB_CATEGORY_LOCATION}
        api={subCategoryApi}
        record={subCategoryRecord}
        list={list}
        title={t('subCategory.title')}
        subtitle={t('subCategory.subtitle')}
        newLabel={t('subCategory.new')}
        search={{
          label: t('subCategory.searchLabel'),
          placeholder: t('subCategory.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'categoryId',
            label: t('subCategory.fieldCategory'),
            options: categories.data?.map((row) => ({
              value: String(row.CategoryID),
              label: row.CategoryName,
            })),
          },
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={SUB_CATEGORY_EXPORT_FILE}
        empty={{ title: t('subCategory.emptyTitle'), description: t('subCategory.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<SubCategoryDto, SubCategoryFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('subCategory.editTitle', { name: editing.SubCategoryName })
            : t('subCategory.createTitle')
        }
        subtitle={t('subCategory.formSubtitle', { unit: bu.name })}
        form={form}
        api={subCategoryApi}
        record={subCategoryRecord}
        row={editing}
        initialValues={initialValues}
      >
        <SubCategoryFormFields category={category} />
      </MasterFormModal>
    </>
  );
}
