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
import { useAllSubCategories } from '@/modules/system-setup/sub-category/api';
import { useListState } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { InitialsTile, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { minorCategoryApi } from '../api';
import { MinorCategoryFormFields } from '../components/MinorCategoryFormFields';
import { MINOR_CATEGORY_EXPORT_FILE, MINOR_CATEGORY_LOCATION } from '../constants';
import type { MinorCategoryDto, MinorCategoryFormValues } from '../types';

type MinorCategoryFilters = { subCategoryId: string | null };

const NO_FILTERS: MinorCategoryFilters = { subCategoryId: null };

const minorCategoryRecord: MasterRecord<MinorCategoryDto> = {
  id: (row) => row.MinorCategoryID,
  name: (row) => row.MinorCategoryName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function MinorCategoryPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<MinorCategoryFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const subCategories = useAllSubCategories();
  const [form] = Form.useForm<MinorCategoryFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MinorCategoryDto>();
  const filterId = Number(list.filters.subCategoryId);
  const parent = editing ?? subCategories.data?.find((row) => row.SubCategoryID === filterId);
  const categoryId = parent?.CategoryID;
  const subCategoryId = parent?.SubCategoryID;

  const initialValues = useMemo<Partial<MinorCategoryFormValues>>(
    () => ({
      CategoryID: categoryId,
      SubCategoryID: subCategoryId,
      MinorCategoryName: editing?.MinorCategoryName ?? '',
    }),
    [editing, categoryId, subCategoryId],
  );

  const openForm = (row?: MinorCategoryDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<MinorCategoryDto> = [
    {
      key: 'name',
      title: t('minorCategory.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.MinorCategoryName} index={row.MinorCategoryID} />}
          title={<span className="erp-master-name">{row.MinorCategoryName}</span>}
        />
      ),
    },
    {
      key: 'subCategory',
      title: t('minorCategory.fieldSubCategory'),
      dataIndex: 'SubCategoryName',
    },
    {
      key: 'items',
      title: t('minorCategory.colItems'),
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('minorCategory.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('minorCategory.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<MinorCategoryDto>[] = [
    { header: t('minorCategory.fieldName'), value: (row) => row.MinorCategoryName },
    { header: t('minorCategory.fieldSubCategory'), value: (row) => row.SubCategoryName },
    { header: t('minorCategory.colItems'), value: (row) => row.ItemCount },
    { header: t('minorCategory.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('minorCategory.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<MinorCategoryDto, MinorCategoryFilters>
        location={MINOR_CATEGORY_LOCATION}
        api={minorCategoryApi}
        record={minorCategoryRecord}
        list={list}
        title={t('minorCategory.title')}
        subtitle={t('minorCategory.subtitle')}
        newLabel={t('minorCategory.new')}
        search={{
          label: t('minorCategory.searchLabel'),
          placeholder: t('minorCategory.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'subCategoryId',
            label: t('minorCategory.fieldSubCategory'),
            options: subCategories.data?.map((row) => ({
              value: String(row.SubCategoryID),
              label: t('minorCategory.subCategoryOption', {
                name: row.SubCategoryName,
                category: row.CategoryName,
              }),
            })),
          },
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={MINOR_CATEGORY_EXPORT_FILE}
        empty={{ title: t('minorCategory.emptyTitle'), description: t('minorCategory.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<MinorCategoryDto, MinorCategoryFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('minorCategory.editTitle', { name: editing.MinorCategoryName })
            : t('minorCategory.createTitle')
        }
        subtitle={t('minorCategory.formSubtitle', { unit: bu.name })}
        form={form}
        api={minorCategoryApi}
        record={minorCategoryRecord}
        row={editing}
        initialValues={initialValues}
      >
        <MinorCategoryFormFields
          currentCategoryId={categoryId}
          currentSubCategoryId={subCategoryId}
        />
      </MasterFormModal>
    </>
  );
}
