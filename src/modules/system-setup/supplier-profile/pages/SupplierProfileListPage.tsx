import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toFilterOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useSupplierGroupOptions } from '@/modules/system-setup/supplier-group/api';
import { useListState } from '@/shared/hooks';
import { AppIcon, InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import type { CsvColumn } from '@/shared/utils';
import { supplierApi } from '../api';
import {
  SUPPLIER_CREATE,
  SUPPLIER_EXPORT_FILE,
  SUPPLIER_PROFILE_LOCATION,
  SUPPLIER_TYPES,
  supplierEditPath,
  supplierViewPath,
} from '../constants';
import { usePaymentLabel, useSupplierTypes } from '../labels';
import { usePaymentTypeOptions } from '../lookups';
import type { SupplierListDto } from '../types';

type SupplierFilters = Record<'groupIds' | 'paymentTypeIds' | 'supplierType', string | null>;

const NO_FILTERS: SupplierFilters = { groupIds: null, paymentTypeIds: null, supplierType: null };

const supplierRecord: MasterRecord<SupplierListDto> = {
  id: (row) => row.SupplierId,
  name: (row) => row.SupplierName,
  isActive: (row) => row.IsActive,
};

const viewPath = (row: SupplierListDto) => supplierViewPath(row.SupplierId);

export function SupplierProfileListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const list = useListState<SupplierFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const groups = useSupplierGroupOptions();
  const paymentTypes = usePaymentTypeOptions();
  const paymentLabel = usePaymentLabel();
  const typesOf = useSupplierTypes();

  const columns: TableColumnsType<SupplierListDto> = [
    {
      key: 'name',
      title: t('supplierProfile.name'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.SupplierName} index={row.SupplierId} />}
          title={<span className="erp-master-name">{row.SupplierName}</span>}
          subtitle={row.BusinessName}
        />
      ),
    },
    {
      key: 'code',
      title: t('supplierProfile.code'),
      render: (_value, row) => <SoftTag>{row.SupplierCode}</SoftTag>,
    },
    { key: 'group', title: t('supplierProfile.group'), dataIndex: 'GroupName' },
    {
      key: 'contact',
      title: t('supplierProfile.colContact'),
      render: (_value, row) =>
        row.ContactPerson ? (
          <TitleCell title={row.ContactPerson} subtitle={row.Mobile} />
        ) : (
          row.Mobile
        ),
    },
    {
      key: 'address',
      title: t('supplierProfile.address'),
      render: (_value, row) => (
        <span className="erp-cell-clip" title={row.Address}>
          {row.Address}
        </span>
      ),
    },
    {
      key: 'type',
      title: t('party.type'),
      render: (_value, row) => typesOf(row).join(', '),
    },
    {
      key: 'payment',
      title: t('supplierProfile.paymentType'),
      render: (_value, row) => paymentLabel(row.PaymentTypeName),
    },
  ];

  const exportColumns: CsvColumn<SupplierListDto>[] = [
    { header: t('supplierProfile.name'), value: (row) => row.SupplierName },
    { header: t('supplierProfile.businessName'), value: (row) => row.BusinessName },
    { header: t('supplierProfile.code'), value: (row) => row.SupplierCode },
    { header: t('supplierProfile.group'), value: (row) => row.GroupName },
    { header: t('party.contactPerson'), value: (row) => row.ContactPerson },
    { header: t('party.mobile'), value: (row) => row.Mobile },
    { header: t('supplierProfile.address'), value: (row) => row.Address },
    { header: t('party.type'), value: (row) => typesOf(row).join(', ') },
    {
      header: t('supplierProfile.paymentType'),
      value: (row) => paymentLabel(row.PaymentTypeName),
    },
    { header: t('supplierProfile.creditDays'), value: (row) => row.PaymentDays },
    { header: t('party.creditLimit'), value: (row) => row.CreditLimit },
  ];

  return (
    <MasterListPage<SupplierListDto, SupplierFilters>
      location={SUPPLIER_PROFILE_LOCATION}
      api={supplierApi}
      record={supplierRecord}
      list={list}
      title={t('supplierProfile.title')}
      subtitle={t('supplierProfile.subtitle')}
      newLabel={t('supplierProfile.new')}
      search={{
        label: t('supplierProfile.searchLabel'),
        placeholder: t('supplierProfile.searchPlaceholder'),
      }}
      filters={[
        {
          key: 'groupIds',
          label: t('supplierProfile.group'),
          options: toFilterOptions(groups.data),
        },
        {
          key: 'paymentTypeIds',
          label: t('supplierProfile.paymentType'),
          options: toFilterOptions(paymentTypes.data).map((option) => ({
            ...option,
            label: paymentLabel(option.label),
          })),
        },
        {
          key: 'supplierType',
          label: t('party.type'),
          options: SUPPLIER_TYPES.map((value) => ({
            value,
            label: t(`supplierProfile.type_${value}`),
          })),
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={SUPPLIER_EXPORT_FILE}
      empty={{
        title: t('supplierProfile.emptyTitle'),
        description: t('supplierProfile.emptyText'),
      }}
      rowHref={viewPath}
      moreActions={(row) => [
        {
          key: 'view',
          label: t('common.view'),
          icon: <AppIcon name="eye" />,
          onClick: () => void navigate(viewPath(row)),
        },
      ]}
      onCreate={() => void navigate(SUPPLIER_CREATE)}
      onEdit={(row) => void navigate(supplierEditPath(row.SupplierId))}
    />
  );
}
