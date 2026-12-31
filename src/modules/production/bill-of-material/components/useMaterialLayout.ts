import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LineColumn, LineLayout } from '@/kits/documents';
import { usePhoneForm } from '@/shared/ui';
import { formatMoney, formatPercent } from '@/shared/utils';
import { BOM_DECIMALS, PERCENT_MAX } from '../constants';
import { unitText } from '../texts';
import type { BomMaterialLineDto, MaterialLine } from '../types';

const isStone = (line: MaterialLine) => line.MaterialKind === 'Stone';

export function useMaterialLayout(
  results: BomMaterialLineDto[] | undefined,
  lines: MaterialLine[],
  showErrors: boolean,
) {
  const { t } = useTranslation();
  const phoneForm = usePhoneForm();
  const hasStones = phoneForm || lines.some(isStone);

  return useMemo((): LineLayout<MaterialLine> => {
    const total = results?.reduce((sum, line) => sum + line.Amount, 0) ?? 0;
    const resultOf = (line: MaterialLine) =>
      results?.find((result) => result.ItemId === line.ItemId);
    const pieces: LineColumn<MaterialLine> = {
      key: 'pieces',
      label: t('bom.pieces'),
      size: 'money',
      isFor: isStone,
      input: (line) =>
        isStone(line)
          ? {
              value: line.Pieces,
              precision: 0,
              status: resultOf(line)?.Errors.length ? 'error' : undefined,
              patch: (Pieces) => ({ Pieces }),
            }
          : null,
      note: (line) => {
        const average = resultOf(line)?.AverageCtPerPiece;
        return average && t('bom.average', { value: average.toFixed(BOM_DECIMALS) });
      },
    };

    return {
      itemLabel: t('bom.material'),
      idOf: (line) => line.ItemId,
      nameOf: (line) => line.ItemName,
      detailOf: (line) =>
        [line.ItemCode, line.ItemTypeName, line.MetalName].filter(Boolean).join(' · '),
      notesOf: (line) => {
        const { Errors = [], Warnings = [] } = resultOf(line) ?? {};
        return [
          ...Errors.map((text) => ({ text, tone: 'danger' as const })),
          ...Warnings.map((text) => ({ text, tone: 'warning' as const })),
        ];
      },
      cardOf: (line) => `${formatMoney(line.UnitCost)} / ${unitText(line.UomName)}`,
      columns: [
        {
          key: 'qty',
          label: t('bom.qtyPerLot'),
          size: 'amount',
          isQty: true,
          input: (line) => ({
            value: line.Quantity,
            suffix: unitText(line.UomName),
            status: showErrors && !line.Quantity ? 'error' : undefined,
            patch: (Quantity) => ({ Quantity }),
          }),
        },
        ...(hasStones ? [pieces] : []),
        {
          key: 'tolerance',
          label: t('bom.tolerance'),
          size: 'money',
          input: (line) => ({
            value: line.TolerancePct,
            max: PERCENT_MAX,
            suffix: '%',
            placeholder: t('bom.fixed'),
            patch: (TolerancePct) => ({ TolerancePct }),
          }),
        },
        {
          key: 'unitPrice',
          label: t('bom.unitPrice'),
          value: (line) => formatMoney(line.UnitCost),
        },
        {
          key: 'amount',
          label: t('bom.amount'),
          isTotal: true,
          isResult: true,
          value: (line) => {
            const result = resultOf(line);
            return result ? formatMoney(result.Amount) : '—';
          },
          note: (line) =>
            total > 0 && formatPercent(((resultOf(line)?.Amount ?? 0) / total) * 100, 1),
        },
      ],
    };
  }, [t, results, hasStones, showErrors]);
}
