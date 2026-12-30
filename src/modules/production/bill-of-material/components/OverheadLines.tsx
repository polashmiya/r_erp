import { Button, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { LineTable, useLines, type LineLayout } from '@/kits/documents';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { AppIcon } from '@/shared/ui';
import { currencySymbol, formatMoney } from '@/shared/utils';
import { useOverheadHeads } from '../api';
import { BASES } from '../constants';
import { newOverhead } from '../request';
import type { BomOverheadLineDto, OverheadLine } from '../types';

export function OverheadLines({
  value: lines = [],
  onChange,
  results,
  showErrors,
}: {
  value?: OverheadLine[];
  onChange?: (lines: OverheadLine[]) => void;
  results?: BomOverheadLineDto[];
  showErrors: boolean;
}) {
  const { t } = useTranslation();
  const heads = useOverheadHeads();

  const placeOf = (line: OverheadLine) => lines.findIndex((other) => other.key === line.key);
  const resultOf = (line: OverheadLine) =>
    results?.length === lines.length ? results[placeOf(line)] : undefined;
  const nameOf = (line: OverheadLine) => t('bom.overheadNo', { no: placeOf(line) + 1 });
  const statusOf = (value: unknown) => (showErrors && !value ? 'error' : undefined);
  const headsFor = (line: OverheadLine) => {
    const result = resultOf(line);
    const saved = result && `${result.HeadCode} · ${result.HeadName}`;
    return withSaved(heads, line.ChartOfAccId ?? undefined, saved);
  };

  const layout: LineLayout<OverheadLine> = {
    hideItem: true,
    idOf: (line) => line.key,
    nameOf,
    titleOf: (line) => resultOf(line)?.HeadName || nameOf(line),
    detailOf: (line) => t(`bom.basis.${line.Basis}`),
    columns: [
      {
        key: 'head',
        label: t('bom.head'),
        size: 'item',
        editor: (line, change) => (
          <OptionSelect
            className="erp-w-full"
            aria-label={`${t('bom.head')}: ${nameOf(line)}`}
            source={headsFor(line)}
            value={line.ChartOfAccId}
            status={statusOf(line.ChartOfAccId)}
            onChange={(ChartOfAccId) => change({ ChartOfAccId: ChartOfAccId ?? null })}
          />
        ),
      },
      {
        key: 'basis',
        label: t('bom.basisLabel'),
        size: 'pay',
        editor: (line, change) => (
          <Select
            className="erp-w-full"
            aria-label={`${t('bom.basisLabel')}: ${nameOf(line)}`}
            value={line.Basis}
            options={BASES.map((value) => ({ value, label: t(`bom.basis.${value}`) }))}
            onChange={(Basis) => change({ Basis })}
          />
        ),
      },
      {
        key: 'rate',
        label: t('bom.rate'),
        size: 'amount',
        isQty: true,
        isMoney: true,
        input: (line) => ({
          value: line.Rate,
          suffix: line.Basis === 'PctMaterial' ? '%' : currencySymbol(),
          status: statusOf(line.Rate),
          patch: (Rate) => ({ Rate }),
        }),
      },
      {
        key: 'amount',
        label: t('bom.amountPerLot'),
        isTotal: true,
        value: (line) => {
          const result = resultOf(line);
          return result ? formatMoney(result.Amount) : '—';
        },
        note: (line) => resultOf(line)?.DriverText,
      },
    ],
  };
  const { table, add } = useLines({ layout, lines, onChange, qtyKey: 'Rate', append: true });

  return (
    <div className="erp-stack">
      <LineTable {...table} empty={false} />
      <span>
        <Button icon={<AppIcon name="plus" />} onClick={() => add([newOverhead()])}>
          {t('bom.addOverhead')}
        </Button>
      </span>
    </div>
  );
}
