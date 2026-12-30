import type { TFunction } from 'i18next';
import { formatNumber, formatQuantity } from '@/shared/utils';
import { CENTS_PER_CARAT, GRAMS_PER_CARAT, WEIGHT_DECIMALS } from './constants';
import type { DesignApproxAmountDto, DesignMetal } from './types';

export type StoneUnit = 'cent' | 'ct';
export type AmountProblem = 'zero' | 'both';

type Basis = Pick<DesignMetal, 'MeasureBasis'>;
type Amount = Partial<Pick<DesignApproxAmountDto, 'ApproxWeight' | 'ApproxPieces'>>;

export const isWeighed = (metal: Basis) => metal.MeasureBasis === 'Purity';
export const isStone = (metal: Basis) => metal.MeasureBasis === 'Grade';

const round = (value: number, decimals: number) => Number(value.toFixed(decimals));

export const toUnit = (carats: number | null, unit: StoneUnit) =>
  carats === null || unit === 'ct' ? carats : round(carats * CENTS_PER_CARAT, WEIGHT_DECIMALS.cent);

export const toCarats = (weight: number | null, unit: StoneUnit) =>
  weight === null || unit === 'ct' ? weight : round(weight / CENTS_PER_CARAT, WEIGHT_DECIMALS.ct);

export const gramsText = (t: TFunction, grams: number) =>
  t('catalogDesign.grams', { value: formatNumber(grams, WEIGHT_DECIMALS.g) });

export function centsText(t: TFunction, carats: number) {
  const cents = round(carats * CENTS_PER_CARAT, WEIGHT_DECIMALS.cent);
  const decimals = String(cents).split('.')[1]?.length;
  return t('catalogDesign.cents', { value: formatNumber(cents, decimals) });
}

function amountText(t: TFunction, metal: Basis & Amount) {
  const { ApproxWeight: weight = null, ApproxPieces: pieces = null } = metal;
  if (isWeighed(metal)) return weight === null ? '' : gramsText(t, weight);
  return [
    pieces !== null && t('catalogDesign.pcs', { value: formatQuantity(pieces) }),
    weight !== null && centsText(t, weight),
  ]
    .filter(Boolean)
    .join(' · ');
}

export const amountTexts = (t: TFunction, metals: (DesignMetal & Amount)[]) =>
  metals.flatMap((metal) => {
    const text = amountText(t, metal);
    return text ? [`${metal.MetalName} ${text}`] : [];
  });

export function grossWeight(metals: (Basis & Amount)[]) {
  const weights = metals.flatMap((metal) =>
    metal.ApproxWeight ? [metal.ApproxWeight * (isStone(metal) ? GRAMS_PER_CARAT : 1)] : [],
  );
  return weights.length ? weights.reduce((sum, weight) => sum + weight) : null;
}

export function amountProblem(
  metal: Basis,
  { ApproxWeight, ApproxPieces }: Pick<DesignApproxAmountDto, 'ApproxWeight' | 'ApproxPieces'>,
): AmountProblem | null {
  if (ApproxWeight === 0 || ApproxPieces === 0) return 'zero';
  const isHalf = (ApproxWeight === null) !== (ApproxPieces === null);
  return isStone(metal) && isHalf ? 'both' : null;
}
