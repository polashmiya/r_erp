import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, DocumentStatusTag, type DocumentListPageProps } from '@/kits/documents';
import { AppIcon, TitleCell, type ListFilterDef, type RowAction } from '@/shared/ui';
import {
  API_DATE_FORMAT,
  formatDate,
  formatDateTime,
  formatQuantity,
  type CsvColumn,
} from '@/shared/utils';
import { KINDS, kindOf, STOCK_CHANGES, type StockChangeKind } from '../constants';
import { amountsOf, formatsOf } from '../totals';
import type { ItemDisposeRowDto, StockChangeFilters, StockChangeStatus } from '../types';

type ListProps<Filters extends StockChangeFilters> = DocumentListPageProps<
  ItemDisposeRowDto,
  undefined,
  Filters
>;

export function ChangeList<Filters extends StockChangeFilters>({
  kind,
  statuses,
  viewPathOf,
  actionsOf,
  ...props
}: Pick<ListProps<Filters>, 'text' | 'api' | 'defaultFilters' | 'newAction' | 'exportFile'> & {
  kind?: StockChangeKind;
  statuses: readonly StockChangeStatus[];
  viewPathOf: (id: number) => string;
  actionsOf: (row: ItemDisposeRowDto) => RowAction[];
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const amounts = kind ?? 'stockAdjustment';
  const format = formatsOf(amounts);
  const kindText = (row: Pick<ItemDisposeRowDto, 'AdjustmentTypeId'>) =>
    t(`${kindOf(row.AdjustmentTypeId)}.title`);

  const columns: TableColumnsType<ItemDisposeRowDto> = [
    {
      key: 'code',
      title: t(`${props.text}.colCode`),
      dataIndex: 'Code',
      render: (code: string, row) => <TitleCell title={code} subtitle={!kind && kindText(row)} />,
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
      title: t(`${amounts}.qty`),
      align: 'end',
      render: (_value, row) => format.qty(amountsOf(amounts, row).qty),
    },
    {
      key: 'cost',
      title: t(`${amounts}.cost`),
      align: 'end',
      isAmount: true,
      render: (_value, row) => format.money(amountsOf(amounts, row).cost),
    },
    {
      key: 'sales',
      title: t(`${amounts}.sales`),
      align: 'end',
      render: (_value, row) => format.money(amountsOf(amounts, row).sales),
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

  const columnsToExport: CsvColumn<ItemDisposeRowDto>[] = [
    { header: t(`${props.text}.colCode`), value: (row) => row.Code },
    ...(kind ? [] : [{ header: t('stockChange.type'), value: kindText }]),
    {
      header: t('document.date'),
      value: (row) => dayjs(row.TransactionDate).format(API_DATE_FORMAT),
    },
    { header: t('document.branch'), value: (row) => row.BranchName },
    { header: t('document.warehouse'), value: (row) => row.WarehouseName },
    { header: t('document.sectionItems'), value: (row) => row.TotalItems },
    { header: t(`${amounts}.qty`), value: (row) => amountsOf(amounts, row).qty },
    { header: t(`${amounts}.cost`), value: (row) => amountsOf(amounts, row).cost },
    { header: t(`${amounts}.sales`), value: (row) => amountsOf(amounts, row).sales },
    { header: t('document.remarks'), value: (row) => row.Remarks },
    { header: t('document.reviewComment'), value: (row) => row.ReviewComment },
    { header: t('document.createdBy'), value: (row) => row.CreatedByName },
    { header: t('document.approvedBy'), value: (row) => row.ApprovedByName },
    { header: t('master.colStatus'), value: (row) => t(`document.status_${row.Status}`) },
  ];

  const filters = [
    ...(kind
      ? []
      : [
          {
            key: 'adjustmentTypeId',
            label: t('stockChange.type'),
            options: KINDS.map((value) => ({
              value: String(STOCK_CHANGES[value].typeId),
              label: t(`${value}.title`),
            })),
          },
        ]),
    {
      key: 'status',
      label: t('master.colStatus'),
      options: statuses.map((value) => ({ value, label: t(`document.status_${value}`) })),
    },
  ] as ListFilterDef<Filters>[];

  return (
    <DocumentListPage
      {...props}
      filters={filters}
      columns={columns}
      rowKey="ItemDisposeId"
      hrefOf={(row) => viewPathOf(row.ItemDisposeId)}
      rowActions={(row) => [
        {
          key: 'view',
          label: t('common.view'),
          icon: <AppIcon name="eye" />,
          onClick: () => navigate(viewPathOf(row.ItemDisposeId)),
        },
        ...actionsOf(row),
      ]}
      exportColumns={columnsToExport as CsvColumn<Partial<ItemDisposeRowDto>>[]}
    />
  );
}
