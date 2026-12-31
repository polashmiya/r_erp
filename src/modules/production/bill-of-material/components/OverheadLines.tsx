import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import { LineAdder, LineTable, useLines, type LineLayout } from '@/kits/documents';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { AppIcon, AppSelect, usePhoneForm } from '@/shared/ui';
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
  const phoneForm = usePhoneForm();
  const heads = useOverheadHeads();

  const placeOf = (line: OverheadLine) => {
    const index = lines.findIndex((other) => other.key === line.key);
    return index < 0 ? lines.length : index;
  };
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
    itemLabel: t('bom.head'),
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
        brief: (line) => t(`bom.basis.${line.Basis}`),
        editor: (line, change) => (
          <AppSelect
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
        isResult: true,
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
      {phoneForm && (
        <LineAdder<never, OverheadLine>
          label={t('bom.addOverhead')}
          layout={layout}
          newLine={newOverhead}
          onAdd={(line) => add([line])}
        />
      )}
      <LineTable {...table} empty={false} />
      {!phoneForm && (
        <span>
          <Button icon={<AppIcon name="plus" />} onClick={() => add([newOverhead()])}>
            {t('bom.addOverhead')}
          </Button>
        </span>
      )}
    </div>
  );
}
