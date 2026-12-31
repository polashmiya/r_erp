import { Button, Form, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { LineAdder, LineTable, SearchBox, useLines, type LineLayout } from '@/kits/documents';
import { AppIcon, AppSelect, usePhoneForm } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useBomSearch } from '../api';
import { BOM_API, OUTPUT_TYPES, PERCENT_MAX } from '../constants';
import { newOutput } from '../request';
import { amountText, itemText, unitText } from '../texts';
import type { BomFormValues, BomItemDto, BomOutputLineDto, OutputLine } from '../types';

const isWastage = (line: OutputLine) => line.OutputType === 'Wastage';

export function OutputLines({
  value: lines = [],
  onChange,
  results,
  showErrors,
}: {
  value?: OutputLine[];
  onChange?: (lines: OutputLine[]) => void;
  results?: BomOutputLineDto[];
  showErrors: boolean;
}) {
  const { t } = useTranslation();
  const phoneForm = usePhoneForm();
  const form = Form.useFormInstance<BomFormValues>();
  const materials = Form.useWatch('materials', form) ?? [];
  const optionsFor = useBomSearch<BomItemDto>(BOM_API.outputItems);

  const placeOf = (line: OutputLine) => {
    const index = lines.findIndex((other) => other.key === line.key);
    return index < 0 ? lines.length : index;
  };
  const resultOf = (line: OutputLine) =>
    results?.length === lines.length ? results[placeOf(line)] : undefined;
  const nameOf = (line: OutputLine) => t('bom.outputNo', { no: placeOf(line) + 1 });
  const statusOf = (value: unknown) => (showErrors && !value ? 'error' : undefined);
  const itemOf = (line: OutputLine) =>
    isWastage(line) ? materials.find((item) => item.ItemId === line.SourceItemId) : line.item;

  const layout: LineLayout<OutputLine> = {
    hideItem: true,
    idOf: (line) => line.key,
    nameOf,
    titleOf: (line) => itemOf(line)?.ItemName ?? nameOf(line),
    detailOf: (line) => t(`bom.output.${line.OutputType}`),
    columns: [
      {
        key: 'type',
        label: t('bom.outputType'),
        size: 'type',
        brief: (line) => t(`bom.output.${line.OutputType}`),
        editor: (line, change) => (
          <AppSelect
            className="erp-w-full"
            aria-label={`${t('bom.outputType')}: ${nameOf(line)}`}
            value={line.OutputType}
            options={OUTPUT_TYPES.map((value) => ({ value, label: t(`bom.output.${value}`) }))}
            onChange={(type) => change({ ...newOutput(type, materials), key: line.key })}
          />
        ),
      },
      {
        key: 'item',
        label: t('bom.outputItem'),
        size: 'item',
        editor: (line, change) =>
          isWastage(line) ? (
            <AppSelect
              className="erp-w-full"
              aria-label={`${t('bom.outputItem')}: ${nameOf(line)}`}
              value={line.SourceItemId}
              status={statusOf(line.SourceItemId)}
              options={materials.map((item) => ({ value: item.ItemId, label: itemText(item) }))}
              onChange={(SourceItemId) => change({ SourceItemId })}
            />
          ) : (
            <SearchBox<BomItemDto>
              label={`${t('bom.outputItem')}: ${nameOf(line)}`}
              placeholder={t('document.itemPlaceholder')}
              optionsFor={optionsFor}
              picked={line.item ?? undefined}
              idOf={(item) => item.ItemId}
              nameOf={itemText}
              detailOf={(item) => item.UomName}
              onPick={(item) => change({ item })}
            />
          ),
      },
      {
        key: 'qty',
        label: t('bom.qtyOrPercent'),
        size: 'amount',
        isQty: true,
        input: (line) =>
          isWastage(line)
            ? {
                value: line.WastagePct,
                max: PERCENT_MAX,
                suffix: '%',
                status: statusOf(line.WastagePct),
                patch: (WastagePct) => ({ WastagePct }),
              }
            : {
                value: line.Quantity,
                suffix: unitText(line.item?.UomName),
                status: statusOf(line.Quantity),
                patch: (Quantity) => ({ Quantity }),
              },
      },
      {
        key: 'quantity',
        label: t('bom.quantity'),
        isResult: true,
        value: (line) => {
          const result = resultOf(line);
          return result?.UomName ? amountText(result.Quantity, result.UomName) : '—';
        },
      },
      {
        key: 'cost',
        label: t('bom.costEffect'),
        isTotal: true,
        isResult: true,
        value: (line) => <CostEffect value={resultOf(line)?.CostEffect} />,
      },
    ],
  };
  const { table, add } = useLines({ layout, lines, onChange, qtyKey: 'Quantity', append: true });

  const start = () => newOutput('Wastage', materials);

  return (
    <div className="erp-stack">
      {phoneForm && (
        <LineAdder<never, OutputLine>
          label={t('bom.addOutput')}
          waiting={!materials.length && t('bom.materialFirst')}
          layout={layout}
          newLine={start}
          onAdd={(line) => add([line])}
        />
      )}
      <LineTable {...table} empty={false} />
      {!phoneForm && (
        <span>
          <Button
            icon={<AppIcon name="plus" />}
            disabled={!materials.length}
            onClick={() => add([start()])}
          >
            {t('bom.addOutput')}
          </Button>
        </span>
      )}
    </div>
  );
}

export function CostEffect({ value }: { value?: number }) {
  const { t } = useTranslation();
  if (!value) return '—';
  return (
    <>
      <Typography.Text type={value > 0 ? 'danger' : 'success'}>
        {value > 0 ? '+' : '−'} {formatMoney(Math.abs(value))}
      </Typography.Text>
      <div className="erp-cell-sub">{t(value > 0 ? 'bom.addsCost' : 'bom.reducesCost')}</div>
    </>
  );
}
