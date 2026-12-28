import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { DocumentHistory, DocumentStatusTag } from '@/kits/documents';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  TitleCell,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatDate, formatDateTime, formatMoney, formatQuantity } from '@/shared/utils';
import { useStockChange } from '../api';
import { codeOf } from '../calculation';
import { STOCK_CHANGES, type StockChangeKind } from '../constants';
import { savedSums } from '../totals';
import type { ItemDisposeDetailDto, ItemDisposeHeaderDto, ItemDisposeLineDto } from '../types';
import { ChangeTotals } from './ChangeTotals';
import { useChangeActions } from './useChangeActions';

export function ChangeView({ kind }: { kind: StockChangeKind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, isLoading, error } = useStockChange(Number(params.get('id')));
  const goBack = () => void navigate(STOCK_CHANGES[kind].list, { replace: true });
  const { actionsOf, printSheet } = useChangeActions(kind, goBack);

  const columns: TableColumnsType<ItemDisposeLineDto> = [
    {
      key: 'item',
      title: t('document.item'),
      render: (_value, line) => (
        <TitleCell
          title={line.ItemName}
          subtitle={[codeOf(line), line.UomName, line.SupplierName].filter(Boolean).join(' · ')}
        />
      ),
    },
    {
      key: 'averageCost',
      title: t('document.averageCost'),
      align: 'end',
      render: (_value, line) => formatMoney(line.AverageCostPrice),
    },
    {
      key: 'salePrice',
      title: t('document.salePrice'),
      align: 'end',
      render: (_value, line) => formatMoney(line.SalesPrice),
    },
    {
      key: 'stock',
      title: t('stockChange.stock'),
      align: 'end',
      render: (_value, line) => formatQuantity(line.CurrentStock),
    },
    {
      key: 'qty',
      title: t(`${kind}.qty`),
      align: 'end',
      render: (_value, line) => <strong>{formatQuantity(line.DisposeQty)}</strong>,
    },
    {
      key: 'after',
      title: t('stockChange.stockAfter'),
      align: 'end',
      render: (_value, line) => formatQuantity(line.StockAfter),
    },
    {
      key: 'cost',
      title: t('stockChange.cost'),
      align: 'end',
      isAmount: true,
      render: (_value, line) => <strong>{formatMoney(line.DisposeCost)}</strong>,
    },
    {
      key: 'sales',
      title: t('stockChange.salesValue'),
      align: 'end',
      render: (_value, line) => formatMoney(line.DisposeSales),
    },
  ];

  const headerOf = (header: ItemDisposeHeaderDto): RecordHeaderProps => ({
    icon: <AppIcon name="warehouse" />,
    title: header.Code,
    backTo: STOCK_CHANGES[kind].list,
    tags: <DocumentStatusTag status={header.Status} />,
    meta: [
      { key: 'date', icon: <AppIcon name="calendar" />, label: formatDate(header.TransactionDate) },
      {
        key: 'warehouse',
        icon: <AppIcon name="warehouse" />,
        label: `${header.BranchName} · ${header.WarehouseName}`,
      },
    ],
    actions: actionsOf(header),
  });

  const infoOf = (header: ItemDisposeHeaderDto) => {
    const always: [label: string, value: string | null, wide?: boolean][] = [
      [t('document.createdBy'), header.CreatedByName],
      [t('document.createdAt'), formatDateTime(header.CreatedAt)],
      [t('document.approvedBy'), header.ApprovedByName],
      [t('document.approvedAt'), formatDateTime(header.ApprovedAt)],
    ];
    const whenKnown: typeof always = [
      [t('document.modifiedBy'), header.ModifiedByName],
      [t('document.modifiedAt'), header.ModifiedAt && formatDateTime(header.ModifiedAt)],
      [t('document.voucher'), header.VoucherCode],
      [t('document.reviewComment'), header.ReviewComment, true],
      [t('document.rejectReason'), header.RejectReason, true],
    ];
    return [
      ...always,
      ...whenKnown.filter(([, value]) => value),
      [t('document.remarks'), header.Remarks, true] as (typeof always)[number],
    ];
  };

  const sectionsOf = ({ Header: header, Items, History }: ItemDisposeDetailDto) => [
    {
      key: 'details',
      content: (
        <DetailSection title={t(`${kind}.sectionDetails`)}>
          <DescriptionList
            columns={4}
            items={infoOf(header).map(([label, value, wide]) => ({
              key: label,
              label,
              value,
              wide,
            }))}
          />
        </DetailSection>
      ),
    },
    {
      key: 'items',
      content: (
        <DetailSection title={t('document.sectionItems')}>
          <DataTable<ItemDisposeLineDto>
            settingsKey={`${kind}-lines`}
            rowKey="ItemDisposeDetailsId"
            mobileCards
            columns={columns}
            dataSource={Items}
          />
        </DetailSection>
      ),
    },
    {
      key: 'totals',
      content: (
        <DetailSection title={t('document.sectionTotals')}>
          <ChangeTotals sums={savedSums(header)} />
        </DetailSection>
      ),
    },
    { key: 'history', content: <DocumentHistory events={History} /> },
  ];

  return (
    <>
      <DetailsPageLayout
        loading={isLoading}
        missing={!data}
        missingTitle={error?.message || t('stockChange.notFound')}
        missingActions={[{ key: 'back', label: t('common.backToList'), onClick: goBack }]}
        crumbs={data && [data.Header.Code]}
        header={data && headerOf(data.Header)}
        tabs={data && [{ key: 'details', label: t(`${kind}.title`), sections: sectionsOf(data) }]}
      />
      {printSheet}
    </>
  );
}
