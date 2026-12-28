import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toFilterOptions, useBranchOptions, useWarehouseOptions } from '@/kits/lookups';
import { MASTER_PAGE_SIZE, messageOf } from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, ListPageLayout, TitleCell, type ActionItem } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  downloadXlsx,
  formatDate,
  formatDateTime,
  formatMoney,
  formatQuantity,
  type CsvColumn,
} from '@/shared/utils';
import { useFetchReceiveList, useReceiveList } from '../api';
import { ReceiveStatusTag } from '../components/ReceiveStatusTag';
import { SupplierSelect } from '../components/SupplierSelect';
import { useReceiveActions } from '../components/useReceiveActions';
import {
  PURCHASE_RECEIVE_CREATE,
  PURCHASE_RECEIVE_EXPORT_FILE,
  PURCHASE_RECEIVE_LOCATION,
  RECEIVE_STATUSES,
  receiveViewPath,
} from '../constants';
import { defaultFilters } from '../request';
import type { PurchaseReceiveRowDto, PurchaseReceiveTotalsDto, ReceiveFilters } from '../types';

const SHOW_ALL_COLUMNS: string[] = [];

export function ReceiveListPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const bu = useBu();
  const access = usePermission(PURCHASE_RECEIVE_LOCATION);
  const list = useListState<ReceiveFilters>({
    filters: defaultFilters(),
    pageSize: MASTER_PAGE_SIZE,
  });
  const { filters } = list;
  const { page, pageSize, search } = list.query;
  const query = { filters, search, page, pageSize };
  const receives = useReceiveList(query);
  const fetchList = useFetchReceiveList();
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(Number(filters.branchId) || undefined);
  const rows = receives.data?.Items;
  const total = receives.data?.TotalCount ?? 0;
  const totals = receives.data?.Totals;
  const { actionsOf, printSheet } = useReceiveActions(() => {
    if (rows?.length === 1 && page > 1) list.changePage(page - 1, pageSize);
  });

  const columns: TableColumnsType<PurchaseReceiveRowDto> = [
    {
      key: 'code',
      title: t('purchaseReceive.colCode'),
      dataIndex: 'PurchaseReceiveCode',
      render: (code: string) => <span className="erp-master-name">{code}</span>,
    },
    {
      key: 'date',
      title: t('purchaseReceive.colDate'),
      render: (_value, row) => (
        <TitleCell
          title={formatDate(row.TransactionDate)}
          subtitle={row.ChallanNo && t('purchaseReceive.challanIs', { no: row.ChallanNo })}
        />
      ),
    },
    {
      key: 'supplier',
      title: t('purchaseReceive.supplier'),
      render: (_value, row) => (
        <TitleCell
          title={row.SupplierName}
          subtitle={
            row.SupplierInvoiceNo && t('purchaseReceive.invoiceIs', { no: row.SupplierInvoiceNo })
          }
        />
      ),
    },
    {
      key: 'branch',
      title: t('purchaseReceive.branch'),
      render: (_value, row) => <TitleCell title={row.BranchName} subtitle={row.WarehouseName} />,
    },
    {
      key: 'qty',
      title: t('purchaseReceive.qty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalQuantity),
    },
    {
      key: 'free',
      title: t('purchaseReceive.freeQty'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalFreeQuantity),
    },
    {
      key: 'vat',
      title: t('purchaseReceive.vat'),
      align: 'end',
      render: (_value, row) => formatMoney(row.TotalVAT),
    },
    {
      key: 'net',
      title: t('purchaseReceive.netPayable'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalNetCost),
    },
    {
      key: 'createdBy',
      title: t('purchaseReceive.createdBy'),
      render: (_value, row) => (
        <TitleCell title={row.CreatedByName} subtitle={formatDateTime(row.ActionDateTime)} />
      ),
    },
    {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => <ReceiveStatusTag status={row.Status} />,
    },
  ];

  type ExportRow = Partial<PurchaseReceiveRowDto> & Omit<PurchaseReceiveTotalsDto, 'TotalCount'>;
  const exportColumns: CsvColumn<ExportRow>[] = [
    { header: t('purchaseReceive.colCode'), value: (row) => row.PurchaseReceiveCode },
    {
      header: t('purchaseReceive.colDate'),
      value: (row) => row.TransactionDate && dayjs(row.TransactionDate).format(API_DATE_FORMAT),
    },
    { header: t('purchaseReceive.challan'), value: (row) => row.ChallanNo },
    { header: t('purchaseReceive.supplier'), value: (row) => row.SupplierName },
    { header: t('purchaseReceive.supplierInvoice'), value: (row) => row.SupplierInvoiceNo },
    { header: t('purchaseReceive.branch'), value: (row) => row.BranchName },
    { header: t('purchaseReceive.warehouse'), value: (row) => row.WarehouseName },
    { header: t('purchaseReceive.qty'), value: (row) => row.TotalQuantity },
    { header: t('purchaseReceive.freeQty'), value: (row) => row.TotalFreeQuantity },
    { header: t('purchaseReceive.vat'), value: (row) => row.TotalVAT },
    { header: t('purchaseReceive.netPayable'), value: (row) => row.TotalNetCost },
    { header: t('purchaseReceive.createdBy'), value: (row) => row.CreatedByName },
    {
      header: t('master.colStatus'),
      value: (row) => row.Status && t(`purchaseReceive.status_${row.Status}`),
    },
  ];

  const exportRows = async () => {
    try {
      const { Items, Totals } = await fetchList({ ...query, page: 1, pageSize: total });
      await downloadXlsx<ExportRow>(
        `${PURCHASE_RECEIVE_EXPORT_FILE}_${filters.fromDate ?? ''}_${filters.toDate ?? ''}`,
        [...Items, { ...Totals, PurchaseReceiveCode: t('table.total') }],
        exportColumns,
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const newAction: ActionItem = {
    key: 'new',
    label: t('purchaseReceive.new'),
    icon: <AppIcon name="plus" />,
    variant: 'primary',
    hidden: !access.create,
    onClick: () => navigate(PURCHASE_RECEIVE_CREATE),
  };

  return (
    <>
      <ListPageLayout<PurchaseReceiveRowDto, ReceiveFilters, string>
        title={t('purchaseReceive.title')}
        subtitle={t('purchaseReceive.subtitle', { unit: bu.name })}
        actions={[
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: total === 0,
            onClick: exportRows,
          },
          newAction,
        ]}
        state={list}
        search={{
          label: t('purchaseReceive.searchLabel'),
          placeholder: t('purchaseReceive.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'fromDate',
            toKey: 'toDate',
            type: 'dateRange',
            label: t('purchaseReceive.colDate'),
          },
          {
            key: 'status',
            label: t('master.colStatus'),
            options: RECEIVE_STATUSES.map((status) => ({
              value: status,
              label: t(`purchaseReceive.status_${status}`),
            })),
          },
          {
            key: 'supplierId',
            label: t('purchaseReceive.supplier'),
            render: (value, onChange) => (
              <SupplierSelect
                className="erp-w-full"
                aria-label={t('purchaseReceive.supplier')}
                placeholder={t('purchaseReceive.supplier')}
                value={value ? Number(value) : undefined}
                savedName={rows?.find((row) => String(row.SupplierId) === value)?.SupplierName}
                onChange={(next) => onChange(next ? String(next) : null)}
              />
            ),
          },
          {
            key: 'branchId',
            label: t('purchaseReceive.branch'),
            options: toFilterOptions(branches.data),
          },
          ...(filters.branchId
            ? [
                {
                  key: 'warehouseId' as const,
                  label: t('purchaseReceive.warehouse'),
                  options: toFilterOptions(warehouses.data),
                },
              ]
            : []),
        ]}
        columns={columns}
        defaultHidden={SHOW_ALL_COLUMNS}
        totals={
          totals && {
            qty: formatQuantity(totals.TotalQuantity),
            free: formatQuantity(totals.TotalFreeQuantity),
            vat: formatMoney(totals.TotalVAT),
            net: formatMoney(totals.TotalNetCost),
          }
        }
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => navigate(receiveViewPath(row.PurchaseReceiveId)),
          },
          ...actionsOf(row),
        ]}
        rowHref={(row) => receiveViewPath(row.PurchaseReceiveId)}
        rows={rows}
        rowKey="PurchaseReceiveId"
        total={total}
        loading={receives.isFetching}
        empty={
          receives.isError
            ? {
                title: t('master.loadFailed'),
                description: messageOf(receives.error, t('master.failed')),
                actions: [
                  {
                    key: 'retry',
                    label: t('master.retry'),
                    icon: <AppIcon name="reload" />,
                    onClick: () => void receives.refetch(),
                  },
                ],
              }
            : {
                title: t('purchaseReceive.emptyTitle'),
                description: t('purchaseReceive.emptyText'),
                actions: [newAction],
              }
        }
      />
      {printSheet}
    </>
  );
}
