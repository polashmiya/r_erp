import type { TFunction } from 'i18next';
import type { TotalRow } from '@/kits/documents';
import { formatMoney, formatNumber } from '@/shared/utils';
import { SHORT_UNITS, WEIGHT_DECIMALS } from './constants';
import type { BomSummaryDto, BomTargetDto } from './types';

export const unitText = (unit = '') => {
  const name = unit.trim().toLowerCase();
  return SHORT_UNITS[name] ?? name;
};

export const amountText = (quantity: number, unit: string) =>
  `${formatNumber(quantity, WEIGHT_DECIMALS)} ${unitText(unit)}`;

export const lotText = (lot: number, unit: string) =>
  `${formatNumber(lot, String(lot).split('.')[1]?.length)} ${unitText(unit)}`;

export const itemText = (item: { ItemCode: string; ItemName: string }) =>
  `${item.ItemCode} · ${item.ItemName}`;

export const targetText = (target: BomTargetDto) => `${target.Code} · ${target.Name}`;

export const costRows = (t: TFunction, summary: BomSummaryDto, unit: string): TotalRow[] => [
  { label: t('bom.materials'), value: formatMoney(summary.MaterialCost) },
  { label: `+ ${t('bom.wastage')}`, value: formatMoney(summary.WastageCost) },
  { label: `− ${t('bom.recovery')}`, value: formatMoney(summary.RecoveryValue) },
  { label: `+ ${t('bom.overheads')}`, value: formatMoney(summary.OverheadCost) },
  {
    label: t('bom.lotCost', { lot: lotText(summary.LotSize, unit) }),
    value: formatMoney(summary.StdCostPerLot),
  },
  {
    label: t('bom.unitCost', { unit: unitText(unit) }),
    value: formatMoney(summary.StdCostPerUnit),
    strong: true,
  },
];

export function weightRows(t: TFunction, summary: BomSummaryDto, unit: string): TotalRow[] {
  const grams = (value: number) => amountText(value, 'gram');
  const per = { unit: unitText(unit) };
  return [
    { label: t('bom.netMetal'), value: grams(summary.NetMetal) },
    ...(summary.MetalWastage
      ? [{ label: `+ ${t('bom.metalWastage')}`, value: grams(summary.MetalWastage) }]
      : []),
    { label: t('bom.metalToIssue'), value: grams(summary.MetalToIssue) },
    ...(summary.StonePieces || summary.StoneCarat
      ? [
          {
            label: t('bom.stonesPerLot'),
            value: t('bom.stonesValue', {
              pieces: formatNumber(summary.StonePieces),
              carat: amountText(summary.StoneCarat, 'carat'),
            }),
          },
        ]
      : []),
    ...(summary.StoneCent ? [{ label: t('bom.stoneCentPer', per), value: summary.StoneCent }] : []),
    { label: t('bom.grossPer', per), value: grams(summary.GrossWeightPerUnit), strong: true },
  ];
}
