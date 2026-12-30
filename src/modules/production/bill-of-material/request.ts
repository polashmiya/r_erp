import type { LineId } from '@/kits/documents';
import type { BusinessUnit } from '@/shared/session';
import type {
  BomDto,
  BomFormValues,
  BomItemOptionDto,
  BomRequestDto,
  MaterialLine,
  OutputLine,
  OutputType,
  OverheadLine,
  TargetType,
} from './types';

let lastKey = 0;
const newKey = () => ++lastKey;

export const newBom = (targetType: TargetType): BomFormValues => ({
  targetType,
  BomName: '',
  LotSize: 1,
  IsDefault: false,
  materials: [],
  outputs: [],
  overheads: [],
});

export const toMaterialLine = ({
  DefaultTolerancePct,
  ...item
}: BomItemOptionDto): MaterialLine => ({
  ...item,
  Quantity: null,
  Pieces: null,
  TolerancePct: DefaultTolerancePct,
  Remarks: null,
});

export const toPastedLine = (
  item: BomItemOptionDto,
  [Quantity = null, TolerancePct = null, Pieces = null]: (number | null)[],
): MaterialLine => {
  const line = toMaterialLine(item);
  return { ...line, Quantity, Pieces, TolerancePct: TolerancePct ?? line.TolerancePct };
};

const mainMaterial = (materials: MaterialLine[]) =>
  materials.find((line) => line.MaterialKind === 'Metal') ?? materials[0];

export const newOutput = (OutputType: OutputType, materials: MaterialLine[]): OutputLine => ({
  key: newKey(),
  OutputType,
  SourceItemId: OutputType === 'Wastage' ? (mainMaterial(materials)?.ItemId ?? null) : null,
  WastagePct: null,
  item: null,
  Quantity: null,
});

export const newOverhead = (): OverheadLine => ({
  key: newKey(),
  ChartOfAccId: null,
  Basis: 'Unit',
  Rate: null,
});

export const withoutMaterials = (outputs: OutputLine[], itemIds: LineId[]) =>
  outputs.filter((line) => !line.SourceItemId || !itemIds.includes(line.SourceItemId));

export function toBomValues(bom: BomDto): BomFormValues {
  const { Target } = bom;
  return {
    targetType: Target.TargetType,
    design: bom.Design ?? undefined,
    ItemTypeId: Target.ItemTypeId ?? undefined,
    item: Target.ItemId
      ? {
          ItemId: Target.ItemId,
          ItemCode: Target.Code,
          ItemName: Target.Name,
          UomName: Target.LotUom,
        }
      : undefined,
    BomName: bom.BomName,
    LotSize: bom.LotSize,
    IsDefault: bom.IsDefault,
    materials: bom.Materials,
    outputs: bom.Outputs.map((line) => ({
      key: newKey(),
      OutputType: line.OutputType,
      SourceItemId: line.SourceItemId,
      WastagePct: line.WastagePct,
      item: line.ItemId
        ? {
            ItemId: line.ItemId,
            ItemCode: line.ItemCode ?? '',
            ItemName: line.ItemName ?? '',
            UomName: line.UomName,
          }
        : null,
      Quantity: line.OutputType === 'Wastage' ? null : line.Quantity,
    })),
    overheads: bom.Overheads.map(({ ChartOfAccId, Basis, Rate }) => ({
      key: newKey(),
      ChartOfAccId,
      Basis,
      Rate,
    })),
  };
}

export const toBomCopy = (bom: BomDto): BomFormValues => ({
  ...toBomValues(bom),
  BomName: '',
  IsDefault: false,
});

export function toBomRequest(bu: BusinessUnit, values: BomFormValues): BomRequestDto {
  const isDesign = values.targetType === 'Design';
  return {
    AccountId: bu.accountId,
    BusinessUnitId: bu.businessUnitId,
    TargetType: values.targetType,
    DesignId: (isDesign && values.design?.DesignId) || null,
    ItemTypeId: (!isDesign && values.ItemTypeId) || null,
    ItemId: (!isDesign && values.item?.ItemId) || null,
    BomName: values.BomName.trim(),
    LotSize: values.LotSize,
    IsDefault: values.IsDefault,
    Materials: values.materials.map((line) => ({
      ItemId: line.ItemId,
      Quantity: line.Quantity,
      Pieces: line.MaterialKind === 'Stone' ? line.Pieces : null,
      TolerancePct: line.TolerancePct,
      Remarks: line.Remarks,
    })),
    Outputs: values.outputs.map(({ OutputType, SourceItemId, WastagePct, item, Quantity }) => ({
      OutputType,
      SourceItemId,
      WastagePct,
      ItemId: item?.ItemId ?? null,
      Quantity,
    })),
    Overheads: values.overheads.map(({ ChartOfAccId, Basis, Rate }) => ({
      ChartOfAccId: ChartOfAccId ?? 0,
      Basis,
      Rate,
    })),
  };
}
