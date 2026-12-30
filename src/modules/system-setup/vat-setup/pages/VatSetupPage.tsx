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
import { InitialsTile, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, formatPercent, type CsvColumn } from '@/shared/utils';
import { supplyTypeOf, vatApi } from '../api';
import { VatFormFields } from '../components/VatFormFields';
import { VAT_EXPORT_FILE, VAT_LOCATION } from '../constants';
import type { VatFormValues, VatSetupDto } from '../types';

const NO_FILTERS: ListFilters = {};

const NEW_VALUES: VatFormValues = { VatName: '', TransactionType: 'Purchase' };

const vatRecord: MasterRecord<VatSetupDto> = {
  id: (row) => row.VatID,
  name: (row) => row.VatName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
  search: (row) => [row.VatName, `${row.VatPercentage}%`, row.TransactionType, row.SupplyTypeName],
  sort: {
    name: (row) => row.VatName,
    percentage: (row) => row.VatPercentage,
    transactionType: (row) => row.TransactionType,
    supplyType: (row) => row.SupplyTypeName,
    count: (row) => row.ItemCount,
    createdAt: (row) => (row.CreatedAt ? Date.parse(row.CreatedAt) : null),
  },
};

export function VatSetupPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<ListFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    sort: { field: ID_SORT, order: 'desc' },
    pageSize: MASTER_PAGE_SIZE,
  });
  const [form] = Form.useForm<VatFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<VatSetupDto>();

  const initialValues = useMemo<VatFormValues>(
    () =>
      editing
        ? {
            VatName: editing.VatName,
            VatPercentage: editing.VatPercentage,
            TransactionType: editing.TransactionType || 'Purchase',
            SupplyTypeId: supplyTypeOf(editing),
          }
        : NEW_VALUES,
    [editing],
  );

  const openForm = (row?: VatSetupDto) => {
    setEditing(row);
    setOpen(true);
  };

  const transactionType = (row: VatSetupDto) =>
    row.TransactionType && t(`vat.type${row.TransactionType}`);

  const columns: TableColumnsType<VatSetupDto> = [
    {
      key: 'name',
      title: t('vat.fieldName'),
      sorter: true,
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.VatName} index={row.VatID} />}
          title={<span className="erp-master-name">{row.VatName}</span>}
        />
      ),
    },
    {
      key: 'percentage',
      title: t('vat.fieldPercentage'),
      sorter: true,
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatPercent(row.VatPercentage),
    },
    {
      key: 'transactionType',
      title: t('vat.fieldTransactionType'),
      sorter: true,
      render: (_value, row) => transactionType(row),
    },
    {
      key: 'supplyType',
      title: t('vat.fieldSupplyType'),
      sorter: true,
      dataIndex: 'SupplyTypeName',
    },
    {
      key: 'count',
      title: t('vat.colItems'),
      sorter: true,
      align: 'end',
      render: (_value, row) => formatNumber(row.ItemCount),
    },
    {
      key: 'createdAt',
      title: t('vat.colCreated'),
      sorter: true,
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('vat.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<VatSetupDto>[] = [
    { header: t('vat.fieldName'), value: (row) => row.VatName },
    { header: t('vat.fieldPercentage'), value: (row) => row.VatPercentage },
    { header: t('vat.fieldTransactionType'), value: transactionType },
    { header: t('vat.fieldSupplyType'), value: (row) => row.SupplyTypeName },
    { header: t('vat.colItems'), value: (row) => row.ItemCount },
    { header: t('vat.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('vat.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<VatSetupDto>
        location={VAT_LOCATION}
        api={vatApi}
        record={vatRecord}
        list={list}
        title={t('vat.title')}
        subtitle={t('vat.subtitle')}
        newLabel={t('vat.new')}
        search={{ label: t('vat.searchLabel'), placeholder: t('vat.searchPlaceholder') }}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={VAT_EXPORT_FILE}
        empty={{ title: t('vat.emptyTitle'), description: t('vat.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<VatSetupDto, VatFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('vat.editTitle', { name: editing.VatName }) : t('vat.createTitle')}
        subtitle={t('vat.formSubtitle', { unit: bu.name })}
        form={form}
        api={vatApi}
        record={vatRecord}
        row={editing}
        initialValues={initialValues}
      >
        <VatFormFields editing={editing} />
      </MasterFormModal>
    </>
  );
}
