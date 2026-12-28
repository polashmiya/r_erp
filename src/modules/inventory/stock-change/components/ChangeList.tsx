import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, DocumentStatusTag } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import { AppIcon, TitleCell } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatMoney,
  formatQuantity,
  type CsvColumn,
} from '@/shared/utils';
import { stockChangeLists } from '../api';
import { STATUSES, STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { defaultFilters } from '../request';
import type { ItemDisposeRowDto } from '../types';
import { useChangeActions } from './useChangeActions';

export function ChangeList({ kind }: { kind: StockChangeKind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { list, create, exportFile } = STOCK_CHANGES[kind];
  const access = usePermission(list);
  const { actionsOf, printSheet } = useChangeActions(kind);

  const columns: TableColumnsType<ItemDisposeRowDto> = [
    {
      key: 'code',
      title: t(`${kind}.colCode`),
      dataIndex: 'Code',
      render: (code: string) => <strong>{code}</strong>,
    },
    {
      key: 'date',
      title: t('document.date'),
      render: (_value, row) => formatDate(row.TransactionDate),
    },
    {
      key: 'branch',
      title: t('document.branch'),
      render: (_value, row) => <TitleCell title={row.BranchName} subtitle={row.WarehouseName} />,
    },
    {
      key: 'items',
      title: t('document.sectionItems'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalItems),
    },
    {
      key: 'qty',
      title: t(`${kind}.qty`),
      align: 'end',
      render: (_value, row) => formatQuantity(row.TotalQty),
    },
    {
      key: 'cost',
      title: t('stockChange.cost'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.TotalCost),
    },
    {
      key: 'sales',
      title: t('stockChange.salesValue'),
      align: 'end',
      render: (_value, row) => formatMoney(row.TotalSales),
    },
    {
      key: 'remarks',
      title: t('document.remarks'),
      render: (_value, row) => <TitleCell title={row.Remarks} subtitle={row.ReviewComment} />,
    },
    {
      key: 'createdBy',
      title: t('document.createdBy'),
      render: (_value, row) => (
        <TitleCell title={row.CreatedByName} subtitle={formatDateTime(row.CreatedAt)} />
      ),
    },
    {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => <DocumentStatusTag status={row.Status} />,
    },
  ];

  const exportColumns: CsvColumn<Partial<ItemDisposeRowDto>>[] = [
    { header: t(`${kind}.colCode`), value: (row) => row.Code },
    {
      header: t('document.date'),
      value: (row) => dayjs(row.TransactionDate).format(API_DATE_FORMAT),
    },
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('document.warehouse'), value: (row) => row.WarehouseName },
    { header: t('document.sectionItems'), value: (row) => row.TotalItems },
    { header: t(`${kind}.qty`), value: (row) => row.TotalQty },
    { header: t('stockChange.cost'), value: (row) => row.TotalCost },
    { header: t('stockChange.salesValue'), value: (row) => row.TotalSales },
    { header: t('document.remarks'), value: (row) => row.Remarks },
    { header: t('document.reviewComment'), value: (row) => row.ReviewComment },
    { header: t('document.createdBy'), value: (row) => row.CreatedByName },
    { header: t('document.approvedBy'), value: (row) => row.ApprovedByName },
    { header: t('master.colStatus'), value: (row) => t(`document.status_${row.Status}`) },
  ];

  return (
    <>
      <DocumentListPage
        text={kind}
        api={stockChangeLists[kind]}
        defaultFilters={defaultFilters()}
        filters={[
          {
            key: 'status',
            label: t('master.colStatus'),
            options: STATUSES.map((value) => ({ value, label: t(`document.status_${value}`) })),
          },
        ]}
        columns={columns}
        rowKey="ItemDisposeId"
        hrefOf={(row) => viewPath(kind, row.ItemDisposeId)}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => navigate(viewPath(kind, row.ItemDisposeId)),
          },
          ...actionsOf(row),
        ]}
        newAction={{
          key: 'new',
          label: t(`${kind}.new`),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          onClick: () => navigate(create),
        }}
        exportFile={exportFile}
        exportColumns={exportColumns}
      />
      {printSheet}
    </>
  );
}
