import type { TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DataTable, StatusTag } from '@/shared/ui';
import { formatDate, formatMoney, formatNumber } from '@/shared/utils';
import { useSupplierPurchases } from '../api';
import { PURCHASE_PAGE_SIZE } from '../constants';
import { withoutLegacyZero } from '../request';
import type { SupplierPurchaseHistoryDto } from '../types';

export function PurchaseHistory({ supplierId }: { supplierId: number }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const purchases = useSupplierPurchases(supplierId, page);

  const status = (row: SupplierPurchaseHistoryDto) => {
    if (row.IsCancelled)
      return <StatusTag tone="danger">{t('supplierProfile.purchaseCancelled')}</StatusTag>;
    return row.IsApproved ? (
      <StatusTag tone="success">{t('supplierProfile.purchaseApproved')}</StatusTag>
    ) : (
      <StatusTag tone="warning">{t('supplierProfile.purchasePending')}</StatusTag>
    );
  };

  const columns: TableColumnsType<SupplierPurchaseHistoryDto> = [
    { key: 'code', title: t('supplierProfile.colReceive'), dataIndex: 'PurchaseReceiveCode' },
    {
      key: 'date',
      title: t('supplierProfile.colDate'),
      render: (_value, row) => formatDate(row.TransactionDate),
    },
    {
      key: 'invoice',
      title: t('supplierProfile.colInvoice'),
      render: (_value, row) => withoutLegacyZero(row.SupplierInvoiceNo),
    },
    {
      key: 'quantity',
      title: t('supplierProfile.colQuantity'),
      align: 'end',
      render: (_value, row) => formatNumber(row.TotalQuantity),
    },
    {
      key: 'net',
      title: t('supplierProfile.colNet'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalNetCost),
    },
    {
      key: 'paid',
      title: t('supplierProfile.colPaid'),
      align: 'end',
      render: (_value, row) => formatMoney(row.TotalPaidAmount),
    },
    {
      key: 'pending',
      title: t('supplierProfile.colPending'),
      align: 'end',
      render: (_value, row) => formatMoney(row.TotalPendingAmount),
    },
    {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => status(row),
    },
  ];

  return (
    <DataTable<SupplierPurchaseHistoryDto>
      settingsKey="supplier-purchases"
      rowKey="PurchaseReceiveId"
      mobileCards
      columns={columns}
      dataSource={purchases.data?.Items ?? []}
      loading={purchases.isFetching}
      empty={{
        title: t(
          purchases.isError ? 'supplierProfile.purchasesFailed' : 'supplierProfile.noPurchases',
        ),
        description: purchases.error?.message,
      }}
      pagination={{
        page,
        pageSize: PURCHASE_PAGE_SIZE,
        pageSizeOptions: [PURCHASE_PAGE_SIZE],
        total: purchases.data?.TotalCount ?? 0,
        onChange: setPage,
      }}
    />
  );
}
