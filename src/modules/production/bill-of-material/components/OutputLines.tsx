import { Button, Form, Select, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { focusNextInput, NumberCell, SearchBox } from '@/kits/documents';
import { AppIcon, RowActions } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useBomSearch } from '../api';
import { BOM_API, OUTPUT_TYPES, PERCENT_MAX } from '../constants';
import { newOutput } from '../request';
import { amountText, itemText, unitText } from '../texts';
import type { BomFormValues, BomItemDto, BomOutputLineDto, OutputLine } from '../types';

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
  const form = Form.useFormInstance<BomFormValues>();
  const materials = Form.useWatch('materials', form) ?? [];
  const optionsFor = useBomSearch<BomItemDto>(BOM_API.outputItems);

  return (
    <div className="erp-stack">
      {lines.length > 0 && (
        <div className="erp-subtable erp-subtable--wide">
          <table onKeyDown={focusNextInput}>
            <thead>
              <tr>
                <th>{t('bom.outputType')}</th>
                <th>{t('bom.outputItem')}</th>
                <th>{t('bom.qtyOrPercent')}</th>
                <th className="erp-lines__num">{t('bom.quantity')}</th>
                <th className="erp-lines__num">{t('bom.costEffect')}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => {
                const result = results?.length === lines.length ? results[index] : undefined;
                const isWastage = line.OutputType === 'Wastage';
                const labelOf = (key: string) => `${t(key)}: ${index + 1}`;
                const replace = (next: OutputLine) =>
                  onChange?.(lines.map((other) => (other === line ? next : other)));
                const statusOf = (value: unknown) => (showErrors && !value ? 'error' : undefined);
                return (
                  <tr key={line.key}>
                    <td className="erp-lines__type">
                      <Select
                        className="erp-w-full"
                        aria-label={labelOf('bom.outputType')}
                        value={line.OutputType}
                        options={OUTPUT_TYPES.map((value) => ({
                          value,
                          label: t(`bom.output.${value}`),
                        }))}
                        onChange={(type) =>
                          replace({ ...newOutput(type, materials), key: line.key })
                        }
                      />
                    </td>
                    <td className="erp-lines__item">
                      {isWastage ? (
                        <Select
                          className="erp-w-full"
                          aria-label={labelOf('bom.outputItem')}
                          value={line.SourceItemId}
                          status={statusOf(line.SourceItemId)}
                          options={materials.map((item) => ({
                            value: item.ItemId,
                            label: itemText(item),
                          }))}
                          onChange={(SourceItemId) => replace({ ...line, SourceItemId })}
                        />
                      ) : (
                        <SearchBox<BomItemDto>
                          label={labelOf('bom.outputItem')}
                          placeholder={t('document.itemPlaceholder')}
                          optionsFor={optionsFor}
                          picked={line.item ?? undefined}
                          idOf={(item) => item.ItemId}
                          nameOf={itemText}
                          detailOf={(item) => item.UomName}
                          onPick={(item) => replace({ ...line, item })}
                        />
                      )}
                    </td>
                    <td className="erp-lines__amount">
                      {isWastage ? (
                        <NumberCell
                          aria-label={labelOf('bom.wastagePct')}
                          value={line.WastagePct}
                          max={PERCENT_MAX}
                          suffix="%"
                          status={statusOf(line.WastagePct)}
                          onChange={(value) => replace({ ...line, WastagePct: value })}
                        />
                      ) : (
                        <NumberCell
                          aria-label={labelOf('bom.quantity')}
                          value={line.Quantity}
                          suffix={unitText(line.item?.UomName)}
                          status={statusOf(line.Quantity)}
                          onChange={(value) => replace({ ...line, Quantity: value })}
                        />
                      )}
                    </td>
                    <td className="erp-lines__num">
                      {result?.UomName ? amountText(result.Quantity, result.UomName) : '—'}
                    </td>
                    <td className="erp-lines__num">
                      <CostEffect value={result?.CostEffect} />
                    </td>
                    <td>
                      <RowActions
                        actions={[
                          {
                            key: 'remove',
                            label: labelOf('document.remove'),
                            icon: <AppIcon name="delete" />,
                            danger: true,
                            onClick: () => onChange?.(lines.filter((other) => other !== line)),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <span>
        <Button
          icon={<AppIcon name="plus" />}
          disabled={!materials.length}
          onClick={() => onChange?.([...lines, newOutput('Wastage', materials)])}
        >
          {t('bom.addOutput')}
        </Button>
      </span>
    </div>
  );
}

export function CostEffect({ value }: { value?: number }) {
  const { t } = useTranslation();
  if (!value) return '—';
  return (
    <Typography.Text type={value > 0 ? 'danger' : 'success'}>
      {value > 0 ? '+' : '−'} {formatMoney(Math.abs(value))} ·{' '}
      {t(value > 0 ? 'bom.addsCost' : 'bom.reducesCost')}
    </Typography.Text>
  );
}
