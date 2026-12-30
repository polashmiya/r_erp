import { Checkbox, Segmented, Typography } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberCell } from '@/kits/documents';
import {
  amountProblem,
  amountTexts,
  centsText,
  gramsText,
  grossWeight,
  isStone,
  isWeighed,
  toCarats,
  toUnit,
  type StoneUnit,
} from '../amounts';
import { WEIGHT_DECIMALS } from '../constants';
import type { DesignApproxAmountDto, DesignMetal } from '../types';

type MetalAmount = DesignMetal & DesignApproxAmountDto;

const STONE_UNITS: StoneUnit[] = ['cent', 'ct'];

function AmountRow({
  metal,
  onChange,
}: {
  metal: MetalAmount;
  onChange: (change: Partial<DesignApproxAmountDto>) => void;
}) {
  const { t } = useTranslation();
  const [unit, setUnit] = useState<StoneUnit>('cent');
  const { ApproxWeight: weight, ApproxPieces: pieces } = metal;
  const stone = isStone(metal);
  const problem = amountProblem(metal, metal);
  const status = problem ? 'error' : undefined;
  const labelOf = (key: string) => `${t(key)}: ${metal.MetalName}`;

  if (!stone && !isWeighed(metal))
    return (
      <tr>
        <td>{metal.MetalName}</td>
        <td colSpan={4}>{t('catalogDesign.noBasis')}</td>
      </tr>
    );

  return (
    <tr>
      <td>
        {metal.MetalName}
        {problem && (
          <Typography.Text type="danger" className="erp-text-sm">
            {' '}
            {t(`catalogDesign.problem.${problem}`)}
          </Typography.Text>
        )}
      </td>
      <td className="erp-lines__money">
        {stone && (
          <NumberCell
            aria-label={labelOf('catalogDesign.pieces')}
            value={pieces}
            precision={0}
            status={status}
            onChange={(ApproxPieces) => onChange({ ApproxPieces })}
          />
        )}
      </td>
      <td className="erp-lines__money">
        <NumberCell
          aria-label={labelOf('catalogDesign.weight')}
          value={stone ? toUnit(weight, unit) : weight}
          precision={WEIGHT_DECIMALS[stone ? unit : 'g']}
          status={status}
          onChange={(value) => onChange({ ApproxWeight: stone ? toCarats(value, unit) : value })}
        />
      </td>
      <td>
        {stone ? (
          <Segmented<StoneUnit>
            size="small"
            aria-label={labelOf('catalogDesign.unit')}
            options={STONE_UNITS.map((value) => ({
              value,
              label: t(`catalogDesign.unit_${value}`),
            }))}
            value={unit}
            onChange={setUnit}
          />
        ) : (
          t('catalogDesign.unit_g')
        )}
      </td>
      <td className="erp-lines__num">
        {stone && weight && pieces ? centsText(t, weight / pieces) : '—'}
      </td>
    </tr>
  );
}

export function MetalAmounts({
  metals,
  value = [],
  onChange,
}: {
  metals: DesignMetal[];
  value?: DesignApproxAmountDto[];
  onChange?: (amounts: DesignApproxAmountDto[]) => void;
}) {
  const { t } = useTranslation();
  const amountOf = (MetalId: number) =>
    value.find((amount) => amount.MetalId === MetalId) ?? {
      MetalId,
      ApproxWeight: null,
      ApproxPieces: null,
    };
  const chosen = metals
    .filter((metal) => value.some((amount) => amount.MetalId === metal.MetalId))
    .map((metal) => ({ ...metal, ...amountOf(metal.MetalId) }));
  const gross = grossWeight(chosen);

  return (
    <div className="erp-stack">
      <Checkbox.Group<number>
        aria-label={t('catalogDesign.metals')}
        options={metals.map((metal) => ({ value: metal.MetalId, label: metal.MetalName }))}
        value={value.map((amount) => amount.MetalId)}
        onChange={(ids) => onChange?.(ids.map(amountOf))}
      />
      {chosen.length > 0 && (
        <div className="erp-subtable">
          <table>
            <thead>
              <tr>
                <th>{t('catalogDesign.metal')}</th>
                <th>{t('catalogDesign.pieces')}</th>
                <th>{t('catalogDesign.weight')}</th>
                <th>{t('catalogDesign.unit')}</th>
                <th className="erp-lines__num">{t('catalogDesign.perPiece')}</th>
              </tr>
            </thead>
            <tbody>
              {chosen.map((metal) => (
                <AmountRow
                  key={metal.MetalId}
                  metal={metal}
                  onChange={(change) =>
                    onChange?.(
                      value.map((amount) =>
                        amount.MetalId === metal.MetalId ? { ...amount, ...change } : amount,
                      ),
                    )
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gross !== null && (
        <Typography.Text type="secondary" role="status">
          {amountTexts(t, chosen).join(' · ')} · {t('catalogDesign.gross')}{' '}
          <strong>≈ {gramsText(t, gross)}</strong>
        </Typography.Text>
      )}
    </div>
  );
}
