import { App, Form } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { focusNextInput, NumberCell, SearchBox } from '@/kits/documents';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useBomSearch } from '../api';
import { BOM_API, BOM_DECIMALS, PERCENT_MAX } from '../constants';
import { toMaterialLine, withoutMaterial } from '../request';
import { itemText, unitText } from '../texts';
import type { BomFormValues, BomItemOptionDto, BomMaterialLineDto, MaterialLine } from '../types';
import { LineNotes } from './LineNotes';

export function MaterialLines({
  value: lines = [],
  onChange,
  results,
  targetItemId,
  showErrors,
}: {
  value?: MaterialLine[];
  onChange?: (lines: MaterialLine[]) => void;
  results?: BomMaterialLineDto[];
  targetItemId?: number;
  showErrors: boolean;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const form = Form.useFormInstance<BomFormValues>();
  const optionsFor = useBomSearch<BomItemOptionDto>(BOM_API.materials, { targetItemId });
  const [newest, setNewest] = useState<number>();
  const hasStones = lines.some((line) => line.MaterialKind === 'Stone');
  const isAdded = (item: BomItemOptionDto) => lines.some((line) => line.ItemId === item.ItemId);

  const add = (item: BomItemOptionDto) => {
    if (isAdded(item))
      return void message.info(t('document.alreadyAdded', { name: item.ItemName }));
    onChange?.([...lines, toMaterialLine(item)]);
    setNewest(item.ItemId);
  };

  const remove = (itemId: number) => {
    const { materials, outputs } = withoutMaterial(form.getFieldsValue(true), itemId);
    form.setFieldValue('outputs', outputs);
    onChange?.(materials);
  };

  return (
    <div className="erp-stack">
      <SearchBox<BomItemOptionDto>
        label={t('bom.materialSearch')}
        placeholder={t('document.itemPlaceholder')}
        optionsFor={optionsFor}
        idOf={(item) => item.ItemId}
        nameOf={itemText}
        detailOf={(item) =>
          [
            item.ItemTypeName,
            item.MetalName,
            `${formatMoney(item.UnitCost)} / ${unitText(item.UomName)}`,
          ]
            .filter(Boolean)
            .join(' · ')
        }
        tagOf={(item) => isAdded(item) && t('document.added')}
        onPick={add}
      />
      {lines.length > 0 && (
        <div className="erp-subtable erp-subtable--wide">
          <table onKeyDown={focusNextInput}>
            <thead>
              <tr>
                <th>{t('bom.material')}</th>
                <th>{t('bom.qtyPerLot')}</th>
                {hasStones && <th>{t('bom.pieces')}</th>}
                <th>{t('bom.tolerance')}</th>
                <th className="erp-lines__num">{t('bom.unitPrice')}</th>
                <th className="erp-lines__num">{t('bom.amount')}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const result = results?.find((other) => other.ItemId === line.ItemId);
                const isStone = line.MaterialKind === 'Stone';
                const labelOf = (key: string) => `${t(key)}: ${line.ItemName}`;
                const change = (patch: Partial<MaterialLine>) =>
                  onChange?.(
                    lines.map((other) => (other === line ? { ...other, ...patch } : other)),
                  );
                return (
                  <tr key={line.ItemId}>
                    <td className="erp-lines__item">
                      <TitleCell
                        title={line.ItemName}
                        subtitle={[line.ItemCode, line.ItemTypeName, line.MetalName]
                          .filter(Boolean)
                          .join(' · ')}
                      />
                      <LineNotes type="danger" texts={result?.Errors} />
                      <LineNotes type="warning" texts={result?.Warnings} />
                    </td>
                    <td className="erp-lines__amount">
                      <NumberCell
                        autoFocus={line.ItemId === newest}
                        aria-label={labelOf('bom.qtyPerLot')}
                        value={line.Quantity}
                        suffix={unitText(line.UomName)}
                        status={showErrors && !line.Quantity ? 'error' : undefined}
                        onChange={(value) => change({ Quantity: value })}
                      />
                    </td>
                    {hasStones && (
                      <td className="erp-lines__money">
                        {isStone && (
                          <>
                            <NumberCell
                              aria-label={labelOf('bom.pieces')}
                              value={line.Pieces}
                              precision={0}
                              status={result?.Errors.length ? 'error' : undefined}
                              onChange={(Pieces) => change({ Pieces })}
                            />
                            {!!result?.AverageCtPerPiece && (
                              <span className="erp-cell-sub">
                                {t('bom.average', {
                                  value: result.AverageCtPerPiece.toFixed(BOM_DECIMALS),
                                })}
                              </span>
                            )}
                          </>
                        )}
                      </td>
                    )}
                    <td className="erp-lines__money">
                      <NumberCell
                        aria-label={labelOf('bom.tolerance')}
                        value={line.TolerancePct}
                        max={PERCENT_MAX}
                        suffix="%"
                        placeholder={t('bom.fixed')}
                        onChange={(value) => change({ TolerancePct: value })}
                      />
                    </td>
                    <td className="erp-lines__num">{formatMoney(line.UnitCost)}</td>
                    <td className="erp-lines__num">
                      <strong>{result ? formatMoney(result.Amount) : '—'}</strong>
                    </td>
                    <td>
                      <RowActions
                        actions={[
                          {
                            key: 'remove',
                            label: labelOf('document.remove'),
                            icon: <AppIcon name="delete" />,
                            danger: true,
                            onClick: () => remove(line.ItemId),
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
    </div>
  );
}
