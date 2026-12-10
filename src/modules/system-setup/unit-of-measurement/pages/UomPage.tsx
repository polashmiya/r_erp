import { Form, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ID_SORT,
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
import { uomApi } from '../api';
import { UomFormFields } from '../components/UomFormFields';
import { UOM_EXPORT_FILE, UOM_LOCATION } from '../constants';
import type { UomDto, UomFormValues } from '../types';

const NO_FILTERS: ListFilters = {};

const createdAt = (row: UomDto) => (row.CreatedAt ? Date.parse(row.CreatedAt) : null);

const uomRecord: MasterRecord<UomDto> = {
  id: (row) => row.UomID,
  name: (row) => row.UomName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
  search: (row) => [row.UomCode, row.UomName, row.UomDescription],
  sort: {
    code: (row) => row.UomCode,
    name: (row) => row.UomName,
    count: (row) => row.ItemCount,
    createdAt,
  },
};

const NEW_VALUES: UomFormValues = {
  UomCode: '',
  UomName: '',
  UomDescription: null,
  IsDecimalAllowed: false,
};

export function UomPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<ListFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    sort: { field: ID_SORT, order: 'desc' },
    pageSize: MASTER_PAGE_SIZE,
  });
  const [form] = Form.useForm<UomFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<UomDto>();

  const initialValues = useMemo<UomFormValues>(
    () =>
      editing
        ? {
            UomCode: editing.UomCode,
            UomName: editing.UomName,
            UomDescription: editing.UomDescription,
            IsDecimalAllowed: editing.IsDecimalAllowed,
          }
        : NEW_VALUES,
    [editing],
  );

  const openForm = (row?: UomDto) => {
    setEditing(row);
    setOpen(true);
  };

  const quantity = (row: UomDto) =>
    row.IsDecimalAllowed ? t('uom.decimalPlaces', { count: row.RoundingLen }) : t('uom.whole');

  const columns: TableColumnsType<UomDto> = [
    {
      key: 'name',
      title: t('uom.fieldName'),
      sorter: true,
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.UomName} index={row.UomID} />}
          title={<span className="erp-master-name">{row.UomName}</span>}
        />
      ),
    },
    {
      key: 'code',
      title: t('uom.fieldCode'),
      sorter: true,
      render: (_value, row) => <SoftTag>{row.UomCode}</SoftTag>,
    },
    { key: 'quantity', title: t('uom.decimal'), render: (_value, row) => quantity(row) },
    {
      key: 'description',
      title: t('uom.colDescription'),
      render: (_value, row) =>
        row.UomDescription && (
          <span className="erp-cell-clip" title={row.UomDescription}>
            {row.UomDescription}
          </span>
        ),
    },
    {
      key: 'count',
      title: t('uom.colItems'),
      sorter: true,
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('uom.colCreated'),
      sorter: true,
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('uom.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<UomDto>[] = [
    { header: t('uom.fieldName'), value: (row) => row.UomName },
    { header: t('uom.fieldCode'), value: (row) => row.UomCode },
    { header: t('uom.decimal'), value: quantity },
    { header: t('uom.colDescription'), value: (row) => row.UomDescription },
    { header: t('uom.colItems'), value: (row) => row.ItemCount },
    { header: t('uom.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('uom.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<UomDto, UomFormValues>
        location={UOM_LOCATION}
        api={uomApi}
        record={uomRecord}
        list={list}
        title={t('uom.title')}
        subtitle={t('uom.subtitle')}
        newLabel={t('uom.new')}
        search={{ label: t('uom.searchLabel'), placeholder: t('uom.searchPlaceholder') }}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={UOM_EXPORT_FILE}
        empty={{ title: t('uom.emptyTitle'), description: t('uom.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<UomDto, UomFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('uom.editTitle', { code: editing.UomCode }) : t('uom.createTitle')}
        subtitle={t('uom.formSubtitle', { unit: bu.name })}
        form={form}
        api={uomApi}
        record={uomRecord}
        row={editing}
        initialValues={initialValues}
      >
        <UomFormFields editing={editing} />
      </MasterFormModal>
    </>
  );
}
