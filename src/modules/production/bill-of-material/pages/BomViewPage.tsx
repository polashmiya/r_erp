import { Alert, type TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { toTotalRows } from '@/kits/documents';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DataTable,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  StatusTag,
  TitleCell,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatDateTime, formatMoney, formatNumber } from '@/shared/utils';
import { useBom } from '../api';
import { CostCard, DesignCard, TextAlert, WeightCard } from '../components/BomSummary';
import { LineNotes } from '../components/LineNotes';
import { CostEffect } from '../components/OutputLines';
import { BOM_LOCATION, bomCopyPath, bomEditPath } from '../constants';
import { amountText, lotText, targetText, unitText } from '../texts';
import type { BomDto, BomMaterialLineDto, BomOutputLineDto, BomOverheadLineDto } from '../types';
import { useDefaultAction } from '../useDefaultAction';

export function BomViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const access = usePermission(BOM_LOCATION);
  const defaultAction = useDefaultAction();
  const { data, isLoading, error } = useBom(Number(params.get('id')));

  const materialColumns: TableColumnsType<BomMaterialLineDto> = [
    {
      key: 'item',
      title: t('bom.material'),
      render: (_value, line) => (
        <>
          <TitleCell
            title={line.ItemName}
            subtitle={[line.ItemCode, line.ItemTypeName, line.MetalName]
              .filter(Boolean)
              .join(' · ')}
          />
          <LineNotes type="danger" texts={line.Errors} />
          <LineNotes type="warning" texts={line.Warnings} />
        </>
      ),
    },
    {
      key: 'qty',
      title: t('bom.qtyPerLot'),
      align: 'end',
      render: (_value, line) => amountText(line.Quantity, line.UomName),
    },
    {
      key: 'pieces',
      title: t('bom.pieces'),
      align: 'end',
      render: (_value, line) => formatNumber(line.Pieces),
    },
    {
      key: 'tolerance',
      title: t('bom.tolerance'),
      align: 'end',
      render: (_value, line) => line.TolerancePct ?? t('bom.fixed'),
    },
    {
      key: 'unitCost',
      title: t('bom.unitPrice'),
      align: 'end',
      render: (_value, line) => formatMoney(line.UnitCost),
    },
    {
      key: 'amount',
      title: t('bom.amount'),
      align: 'end',
      isAmount: true,
      render: (_value, line) => <strong>{formatMoney(line.Amount)}</strong>,
    },
  ];

  const outputColumns: TableColumnsType<BomOutputLineDto> = [
    {
      key: 'item',
      title: t('bom.outputItem'),
      render: (_value, line) => (
        <TitleCell
          title={
            line.ItemName ??
            data?.Materials.find((item) => item.ItemId === line.SourceItemId)?.ItemName
          }
          subtitle={t(`bom.output.${line.OutputType}`)}
        />
      ),
    },
    {
      key: 'percent',
      title: t('bom.wastagePct'),
      align: 'end',
      render: (_value, line) => line.WastagePct ?? '—',
    },
    {
      key: 'qty',
      title: t('bom.quantity'),
      align: 'end',
      render: (_value, line) => amountText(line.Quantity, line.UomName),
    },
    {
      key: 'effect',
      title: t('bom.costEffect'),
      align: 'end',
      isAmount: true,
      render: (_value, line) => <CostEffect value={line.CostEffect} />,
    },
  ];

  const overheadColumns: TableColumnsType<BomOverheadLineDto> = [
    {
      key: 'head',
      title: t('bom.head'),
      render: (_value, line) => <TitleCell title={line.HeadName} subtitle={line.HeadCode} />,
    },
    {
      key: 'basis',
      title: t('bom.basisLabel'),
      render: (_value, line) => t(`bom.basis.${line.Basis}`),
    },
    {
      key: 'rate',
      title: t('bom.rate'),
      align: 'end',
      render: (_value, line) =>
        line.Basis === 'PctMaterial' ? `${line.Rate} %` : formatMoney(line.Rate),
    },
    {
      key: 'amount',
      title: t('bom.amountPerLot'),
      align: 'end',
      isAmount: true,
      render: (_value, line) => (
        <>
          <strong>{formatMoney(line.Amount)}</strong>
          <div className="erp-cell-sub">{line.DriverText}</div>
        </>
      ),
    },
  ];

  const headerOf = (bom: BomDto): RecordHeaderProps => ({
    icon: <AppIcon name="tool" />,
    title: bom.BomCode,
    backTo: BOM_LOCATION,
    tags: (
      <>
        <StatusTag tone={bom.IsActive ? 'success' : 'neutral'} dot>
          {t(bom.IsActive ? 'master.active' : 'master.inactive')}
        </StatusTag>
        {bom.IsDefault && <StatusTag tone="primary">{t('bom.default')}</StatusTag>}
      </>
    ),
    meta: [
      { key: 'name', icon: <AppIcon name="tag" />, label: bom.BomName },
      { key: 'target', icon: <AppIcon name="box" />, label: targetText(bom.Target) },
    ],
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit || !bom.Actions.CanEdit,
        onClick: () => void navigate(bomEditPath(bom.BomId)),
      },
      {
        key: 'copy',
        label: t('bom.copy'),
        icon: <AppIcon name="copy" />,
        hidden: !access.create,
        onClick: () => void navigate(bomCopyPath(bom.BomId)),
      },
      { ...defaultAction(bom), hidden: !access.edit || !bom.Actions.CanSetDefault },
    ],
  });

  const moneyOf = ({ Materials, Summary, Target }: BomDto) =>
    toTotalRows([
      [t('bom.materials'), formatNumber(Materials.length)],
      [
        t('bom.lotCost', { lot: lotText(Summary.LotSize, Target.LotUom) }),
        formatMoney(Summary.StdCostPerLot),
      ],
      [t('bom.unitCost', { unit: unitText(Target.LotUom) }), formatMoney(Summary.StdCostPerUnit)],
    ]);

  const infoOf = (bom: BomDto): [label: string, value: string | null][] => [
    [t('bom.targetType'), t(`bom.target.${bom.Target.TargetType}`)],
    [t('bom.designOrItem'), targetText(bom.Target)],
    [t('bom.lotSize'), lotText(bom.LotSize, bom.Target.LotUom)],
    [t('bom.itemType'), bom.Target.ItemTypeName],
    [t('document.createdBy'), bom.CreatedByName],
    [t('document.createdAt'), formatDateTime(bom.CreatedAt)],
    [t('document.modifiedBy'), bom.ModifiedByName],
    [t('document.modifiedAt'), bom.ModifiedAt && formatDateTime(bom.ModifiedAt)],
  ];

  const sectionsOf = (bom: BomDto) => [
    {
      key: 'details',
      content: (
        <DetailSection title={t('bom.sectionDetails')}>
          {bom.Actions.InfoNote && <Alert type="info" showIcon title={bom.Actions.InfoNote} />}
          {bom.Design && <DesignCard design={bom.Design} />}
          <DescriptionList
            columns={4}
            items={infoOf(bom)
              .filter(([, value]) => value)
              .map(([label, value]) => ({ key: label, label, value }))}
          />
        </DetailSection>
      ),
    },
    ...(bom.Warnings.length
      ? [
          {
            key: 'warnings',
            content: <TextAlert type="warning" title={t('bom.warnings')} texts={bom.Warnings} />,
          },
        ]
      : []),
    {
      key: 'materials',
      content: (
        <DetailSection title={t('bom.materials')}>
          <DataTable<BomMaterialLineDto>
            settingsKey="bom-materials"
            rowKey="LineNumber"
            mobileCards
            columns={materialColumns}
            dataSource={bom.Materials}
          />
        </DetailSection>
      ),
    },
    ...(bom.Outputs.length
      ? [
          {
            key: 'outputs',
            content: (
              <DetailSection title={t('bom.outputs')}>
                <DataTable<BomOutputLineDto>
                  settingsKey="bom-outputs"
                  rowKey="LineNumber"
                  mobileCards
                  columns={outputColumns}
                  dataSource={bom.Outputs}
                />
              </DetailSection>
            ),
          },
        ]
      : []),
    ...(bom.Overheads.length
      ? [
          {
            key: 'overheads',
            content: (
              <DetailSection title={t('bom.overheads')}>
                <DataTable<BomOverheadLineDto>
                  settingsKey="bom-overheads"
                  rowKey="LineNumber"
                  mobileCards
                  columns={overheadColumns}
                  dataSource={bom.Overheads}
                />
              </DetailSection>
            ),
          },
        ]
      : []),
  ];

  const asideOf = (bom: BomDto) => [
    {
      key: 'cost',
      content: <CostCard summary={bom.Summary} unit={bom.Target.LotUom} />,
    },
    ...(bom.Summary.HasWeight
      ? [
          {
            key: 'weight',
            content: <WeightCard summary={bom.Summary} unit={bom.Target.LotUom} />,
          },
        ]
      : []),
  ];

  return (
    <DetailsPageLayout
      loading={isLoading}
      missing={!data}
      missingTitle={error?.message || t('bom.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(BOM_LOCATION),
        },
      ]}
      crumbs={data && [data.BomCode]}
      header={data && headerOf(data)}
      money={data && { rows: moneyOf(data) }}
      aside={data && asideOf(data)}
      tabs={data && [{ key: 'bom', label: t('bom.title'), sections: sectionsOf(data) }]}
    />
  );
}
