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
  type RowAction,
} from '@/shared/ui';
import { formatDate, formatDateTime } from '@/shared/utils';
import { useStockChange } from '../api';
import { codeOf } from '../calculation';
import { kindOf } from '../constants';
import { lineColumns } from '../line-columns';
import { savedSums } from '../totals';
import type { ItemDisposeDetailDto, ItemDisposeHeaderDto, ItemDisposeLineDto } from '../types';
import { ChangeTotals } from './ChangeTotals';

const WITH_SYMBOL = { symbol: true };
const BOLD_COLUMNS = ['qty', 'cost'];

export function ChangeDetails({
  backTo,
  actionsOf,
}: {
  backTo: string;
  actionsOf: (header: ItemDisposeHeaderDto) => RowAction[];
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, isLoading, error } = useStockChange(Number(params.get('id')));
  const kind = kindOf(data?.Header.AdjustmentTypeId ?? 0);

  const columnsOf = (header: ItemDisposeHeaderDto): TableColumnsType<ItemDisposeLineDto> => [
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
    ...lineColumns(t, header, WITH_SYMBOL).map(({ key, title, valueOf, noteOf }) => ({
      key,
      title,
      align: 'end' as const,
      isAmount: key === 'cost',
      render: (_value: unknown, line: ItemDisposeLineDto) => {
        const note = noteOf?.(line);
        if (note) return <TitleCell title={valueOf(line)} subtitle={note} />;
        return BOLD_COLUMNS.includes(key) ? <strong>{valueOf(line)}</strong> : valueOf(line);
      },
    })),
  ];

  const headerOf = (header: ItemDisposeHeaderDto): RecordHeaderProps => ({
    icon: <AppIcon name="warehouse" />,
    title: header.Code,
    backTo,
    tags: <DocumentStatusTag status={header.Status} />,
    meta: [
      { key: 'kind', icon: <AppIcon name="file-text" />, label: t(`${kind}.title`) },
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
            columns={columnsOf(header)}
            dataSource={Items}
          />
        </DetailSection>
      ),
    },
    {
      key: 'totals',
      content: (
        <DetailSection title={t('document.sectionTotals')}>
          <ChangeTotals kind={kind} sums={savedSums(header)} />
        </DetailSection>
      ),
    },
    { key: 'history', content: <DocumentHistory events={History} /> },
  ];

  return (
    <DetailsPageLayout
      loading={isLoading}
      missing={!data}
      missingTitle={error?.message || t('stockChange.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(backTo, { replace: true }),
        },
      ]}
      crumbs={data && [data.Header.Code]}
      header={data && headerOf(data.Header)}
      tabs={data && [{ key: 'details', label: t(`${kind}.title`), sections: sectionsOf(data) }]}
    />
  );
}
