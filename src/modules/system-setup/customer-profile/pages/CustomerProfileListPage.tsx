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
import { useCustomerGroupOptions } from '@/modules/system-setup/customer-group/api';
import { useListState } from '@/shared/hooks';
import { AppIcon, InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatMoney, formatNumber, type CsvColumn } from '@/shared/utils';
import { customerApi, useOfficeOptions } from '../api';
import {
  CUSTOMER_CREATE,
  CUSTOMER_EXPORT_FILE,
  CUSTOMER_PROFILE_LOCATION,
  CUSTOMER_TYPES,
  customerEditPath,
  customerViewPath,
} from '../constants';
import type { CustomerListDto } from '../types';

type CustomerFilters = Record<'groupIds' | 'branchIds' | 'customerType', string | null>;

const NO_FILTERS: CustomerFilters = { groupIds: null, branchIds: null, customerType: null };

const customerRecord: MasterRecord<CustomerListDto> = {
  id: (row) => row.CustomerId,
  name: (row) => row.CustomerName,
  isActive: (row) => row.IsActive,
};

const viewPath = (row: CustomerListDto) => customerViewPath(row.CustomerId);

export function CustomerProfileListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const list = useListState<CustomerFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const groups = useCustomerGroupOptions();
  const offices = useOfficeOptions();
  const typeLabel = (type: string) => t(`customerProfile.type_${type}`, { defaultValue: type });

  const columns: TableColumnsType<CustomerListDto> = [
    {
      key: 'name',
      title: t('customerProfile.name'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.CustomerName} index={row.CustomerId} />}
          title={<span className="erp-master-name">{row.CustomerName}</span>}
          subtitle={row.BillingName}
        />
      ),
    },
    {
      key: 'code',
      title: t('customerProfile.code'),
      render: (_value, row) => <SoftTag>{row.CustomerCode}</SoftTag>,
    },
    { key: 'group', title: t('customerProfile.group'), dataIndex: 'GroupName' },
    { key: 'mobile', title: t('party.mobile'), dataIndex: 'Mobile' },
    { key: 'contactNo', title: t('customerProfile.contactNo'), dataIndex: 'ContactNo' },
    {
      key: 'points',
      title: t('customerProfile.colPoints'),
      align: 'end',
      render: (_value, row) => formatNumber(row.BonusPoint, 2),
    },
    {
      key: 'redeemed',
      title: t('customerProfile.colRedeemed'),
      render: (_value, row) => formatDate(row.LastPointRedeemDate),
    },
    { key: 'office', title: t('customerProfile.office'), dataIndex: 'OfficeName' },
    {
      key: 'address',
      title: t('customerProfile.billingAddress'),
      render: (_value, row) => (
        <span className="erp-cell-clip" title={row.BillingAddress}>
          {row.BillingAddress}
        </span>
      ),
    },
    {
      key: 'creditLimit',
      title: t('party.creditLimit'),
      align: 'end',
      render: (_value, row) => formatMoney(row.CreditLimit),
    },
    {
      key: 'type',
      title: t('party.type'),
      render: (_value, row) => typeLabel(row.CustomerType),
    },
    {
      key: 'created',
      title: t('customerProfile.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
  ];

  const exportColumns: CsvColumn<CustomerListDto>[] = [
    { header: t('customerProfile.name'), value: (row) => row.CustomerName },
    { header: t('customerProfile.billingName'), value: (row) => row.BillingName },
    { header: t('customerProfile.code'), value: (row) => row.CustomerCode },
    { header: t('customerProfile.group'), value: (row) => row.GroupName },
    { header: t('party.mobile'), value: (row) => row.Mobile },
    { header: t('customerProfile.contactNo'), value: (row) => row.ContactNo },
    { header: t('customerProfile.colPoints'), value: (row) => row.BonusPoint },
    {
      header: t('customerProfile.colRedeemed'),
      value: (row) => formatDate(row.LastPointRedeemDate),
    },
    { header: t('customerProfile.office'), value: (row) => row.OfficeName },
    { header: t('customerProfile.billingAddress'), value: (row) => row.BillingAddress },
    { header: t('party.creditLimit'), value: (row) => row.CreditLimit },
    { header: t('party.type'), value: (row) => typeLabel(row.CustomerType) },
    { header: t('customerProfile.colCreated'), value: (row) => formatDate(row.CreatedAt) },
  ];

  return (
    <MasterListPage<CustomerListDto, CustomerFilters>
      location={CUSTOMER_PROFILE_LOCATION}
      api={customerApi}
      record={customerRecord}
      list={list}
      title={t('customerProfile.title')}
      subtitle={t('customerProfile.subtitle')}
      newLabel={t('customerProfile.new')}
      search={{
        label: t('customerProfile.searchLabel'),
        placeholder: t('customerProfile.searchPlaceholder'),
      }}
      filters={[
        {
          key: 'groupIds',
          label: t('customerProfile.group'),
          options: toFilterOptions(groups.data),
        },
        {
          key: 'branchIds',
          label: t('customerProfile.office'),
          options: toFilterOptions(offices.data),
        },
        {
          key: 'customerType',
          label: t('party.type'),
          options: CUSTOMER_TYPES.map((value) => ({ value, label: typeLabel(value) })),
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={CUSTOMER_EXPORT_FILE}
      empty={{
        title: t('customerProfile.emptyTitle'),
        description: t('customerProfile.emptyText'),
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
      onCreate={() => void navigate(CUSTOMER_CREATE)}
      onEdit={(row) => void navigate(customerEditPath(row.CustomerId))}
    />
  );
}
