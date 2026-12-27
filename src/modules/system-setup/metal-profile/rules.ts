import { toItems } from '@/kits/lookups';
import { MAX_PURITY, PURITY_SPREAD, RANGE_DECIMALS } from './constants';
import type {
  AttributeKey,
  MetalAttributeDto,
  MetalProfileDto,
  MetalProfileFormValues,
  MetalType,
  PurityValues,
} from './types';

const METAL_ATTRIBUTES: Record<string, AttributeKey[]> = {
  GL: ['Karat', 'GoldColor'],
  SL: ['Grade'],
  PT: ['Grade', 'Alloy'],
  DM: ['Origin', 'Shape', 'Clarity', 'Color'],
};

export const PURITY_FIELDS = ['StdPurity', 'MinPurity', 'MaxPurity'] as const;
export const SIZE_FIELDS = ['SizeFromCt', 'SizeToCt'] as const;
export const MM_FIELDS = ['MmFrom', 'MmTo'] as const;

export const attributesOf = (metal: MetalType) => METAL_ATTRIBUTES[metal.MetalCode] ?? [];
export const attributeId = (key: AttributeKey) => `${key}AttrId` as const;
export const isOptional = (key: AttributeKey) => key === 'Alloy';
export const setsPurity = (key: AttributeKey) => key === 'Karat' || key === 'Grade';
export const isStone = (metal: MetalType) => metal.MeasureBasis !== 'Purity';

export const attributeText = (row: MetalProfileDto, key: AttributeKey) =>
  key === 'Karat' ? row.KaratText : row[key];

export const attributeItems = (rows: MetalAttributeDto[], metal: MetalType, key: AttributeKey) =>
  toItems(
    rows.filter((row) => row.MetalTypeId === metal.MetalTypeId && row.AttributeType === key),
    (row) => row.AttributeId,
    (row) => row.Text,
  );

export const numberText = (value: number | null | undefined) =>
  value === null || value === undefined ? '—' : String(value);

export const rangeText = (from?: number | null, to?: number | null) =>
  from == null && to == null ? '—' : `${numberText(from)} – ${numberText(to)}`;

const rounded = (value: number) => Number(value.toFixed(RANGE_DECIMALS));

export function purityOf({ IsMixed, DefaultPurity }: MetalAttributeDto): PurityValues | null {
  if (IsMixed) return { StdPurity: null, MinPurity: 0, MaxPurity: MAX_PURITY };
  if (DefaultPurity === null) return null;
  return {
    StdPurity: DefaultPurity,
    MinPurity: rounded(DefaultPurity - PURITY_SPREAD),
    MaxPurity: rounded(Math.min(MAX_PURITY, DefaultPurity + PURITY_SPREAD)),
  };
}

export function isComplete(metal: MetalType, mixed: boolean, values: MetalProfileFormValues) {
  const range = isStone(metal) ? SIZE_FIELDS : mixed ? PURITY_FIELDS.slice(1) : PURITY_FIELDS;
  const attributes = attributesOf(metal).filter((key) => !isOptional(key));
  return ['UseAsItemTypeId' as const, ...attributes.map(attributeId), ...range].every(
    (name) => values[name] != null,
  );
}

export const isLooser = (row: MetalProfileDto, values: MetalProfileFormValues) =>
  (values.MinPurity ?? MAX_PURITY) < (row.MinPurity ?? 0) ||
  (values.MaxPurity ?? 0) > (row.MaxPurity ?? MAX_PURITY);
