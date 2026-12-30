import { Button, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { focusNextInput, NumberCell } from '@/kits/documents';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { AppIcon, RowActions, TitleCell } from '@/shared/ui';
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

  return (
    <div className="erp-stack">
      {lines.length > 0 && (
        <div className="erp-subtable erp-subtable--wide">
          <table onKeyDown={focusNextInput}>
            <thead>
              <tr>
                <th>{t('bom.head')}</th>
                <th>{t('bom.basisLabel')}</th>
                <th>{t('bom.rate')}</th>
                <th className="erp-lines__num">{t('bom.amountPerLot')}</th>
                <th aria-label={t('table.actions')} />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => {
                const result = results?.length === lines.length ? results[index] : undefined;
                const labelOf = (key: string) => `${t(key)}: ${index + 1}`;
                const change = (patch: Partial<OverheadLine>) =>
                  onChange?.(
                    lines.map((other) => (other === line ? { ...other, ...patch } : other)),
                  );
                const statusOf = (value: unknown) => (showErrors && !value ? 'error' : undefined);
                return (
                  <tr key={line.key}>
                    <td className="erp-lines__item">
                      <OptionSelect
                        className="erp-w-full"
                        aria-label={labelOf('bom.head')}
                        source={withSaved(
                          heads,
                          line.ChartOfAccId ?? undefined,
                          result && `${result.HeadCode} · ${result.HeadName}`,
                        )}
                        value={line.ChartOfAccId}
                        status={statusOf(line.ChartOfAccId)}
                        onChange={(ChartOfAccId) => change({ ChartOfAccId: ChartOfAccId ?? null })}
                      />
                    </td>
                    <td className="erp-lines__pay">
                      <Select
                        className="erp-w-full"
                        aria-label={labelOf('bom.basisLabel')}
                        value={line.Basis}
                        options={BASES.map((value) => ({ value, label: t(`bom.basis.${value}`) }))}
                        onChange={(Basis) => change({ Basis })}
                      />
                    </td>
                    <td className="erp-lines__amount">
                      <NumberCell
                        aria-label={labelOf('bom.rate')}
                        value={line.Rate}
                        suffix={line.Basis === 'PctMaterial' ? '%' : currencySymbol()}
                        status={statusOf(line.Rate)}
                        onChange={(value) => change({ Rate: value })}
                      />
                    </td>
                    <td className="erp-lines__num">
                      <TitleCell
                        title={result ? formatMoney(result.Amount) : '—'}
                        subtitle={result?.DriverText}
                      />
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
          onClick={() => onChange?.([...lines, newOverhead()])}
        >
          {t('bom.addOverhead')}
        </Button>
      </span>
    </div>
  );
}
