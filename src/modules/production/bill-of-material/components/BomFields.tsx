import { App, Button, Form, Input, type InputRef } from 'antd';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NumberCell, SearchBox, useRequired } from '@/kits/documents';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { AppSelect, Field, FieldInput, FieldSection } from '@/shared/ui';
import { useBomItemTypes, useBomSearch } from '../api';
import { BOM_API, BOM_NAME_MAX } from '../constants';
import { withoutMaterials } from '../request';
import { itemText, unitText } from '../texts';
import type { BomDesignCardDto, BomDto, BomFormValues, BomItemDto, TargetType } from '../types';

const NO_ITEM = { item: undefined };
const NO_TARGET = { ...NO_ITEM, design: undefined, ItemTypeId: undefined };

const designText = (design: BomDesignCardDto) => `${design.DesignCode} · ${design.DesignName}`;
const sameName = (a: string, b: string) =>
  a.trim().replace(/\s+/g, ' ').toLowerCase() === b.toLowerCase();

export function BomFields({
  row,
  targetTypes,
  values,
  unit,
  suggestedName,
}: {
  row?: BomDto;
  targetTypes: TargetType[];
  values: BomFormValues;
  unit: string;
  suggestedName?: string;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();
  const form = Form.useFormInstance<BomFormValues>();
  const name = useRef<InputRef>(null);
  const itemTypes = useBomItemTypes();
  const { targetType, ItemTypeId, design, item } = values;
  const designsFor = useBomSearch<BomDesignCardDto>(BOM_API.designs);
  const itemsFor = useBomSearch<BomItemDto>(BOM_API.items, { itemTypeId: ItemTypeId });
  const isLocked = !!row;
  const hasTarget = targetType === 'Design' ? !!design : !!item;

  const pickItem = (picked: BomItemDto) => {
    const current = form.getFieldsValue(true) as BomFormValues;
    form.setFieldsValue({ item: picked });
    void form.validateFields(['item']);
    if (!current.materials.some((line) => line.ItemId === picked.ItemId)) return;
    form.setFieldsValue({
      materials: current.materials.filter((line) => line.ItemId !== picked.ItemId),
      outputs: withoutMaterials(current.outputs, [picked.ItemId]),
    });
    void message.warning(t('bom.ownItemRemoved', { name: picked.ItemName }));
  };

  const useSuggestion = () => {
    form.setFieldValue('BomName', suggestedName);
    name.current?.focus({ cursor: 'end' });
  };

  const nameHint = !hasTarget
    ? undefined
    : suggestedName
      ? !sameName(values.BomName, suggestedName) && (
          <>
            {t('bom.suggested')}
            <Button type="link" size="small" onClick={useSuggestion}>
              {suggestedName}
            </Button>
          </>
        )
      : t('bom.noSuggestion');

  const defaultHint = row?.IsDefault
    ? 'bom.isDefaultHint'
    : row && !row.IsActive
      ? 'bom.inactiveHint'
      : 'bom.defaultHint';

  return (
    <FieldSection title={t('bom.sectionDetails')} columns={2}>
      <Field name="targetType" label={t('bom.targetType')} wide={targetType === 'Design'}>
        <AppSelect
          disabled={isLocked}
          options={targetTypes.map((value) => ({ value, label: t(`bom.target.${value}`) }))}
          onChange={() => form.setFieldsValue(NO_TARGET)}
        />
      </Field>
      {targetType === 'Design' ? (
        <Field wide name="design" label={t('bom.design')} rules={required('bom.design')}>
          <SearchBox<BomDesignCardDto>
            label={t('bom.design')}
            placeholder={t('bom.designPlaceholder')}
            disabled={isLocked}
            optionsFor={designsFor}
            picked={design}
            idOf={(option) => option.DesignId}
            nameOf={designText}
            detailOf={(option) =>
              [option.CategoryName, option.SubCategoryName, option.MinorCategoryName]
                .filter(Boolean)
                .join(' › ')
            }
            onPick={(picked) => {
              form.setFieldsValue({ design: picked });
              void form.validateFields(['design']);
            }}
          />
        </Field>
      ) : (
        <>
          <Field name="ItemTypeId" label={t('bom.itemType')} rules={required('bom.itemType')}>
            <OptionSelect
              source={withSaved(itemTypes, ItemTypeId, row?.Target.ItemTypeName)}
              disabled={isLocked}
              onChange={() => form.setFieldsValue(NO_ITEM)}
            />
          </Field>
          <Field wide name="item" label={t('document.item')} rules={required('document.item')}>
            <SearchBox<BomItemDto>
              label={t('document.item')}
              placeholder={ItemTypeId ? t('document.itemPlaceholder') : t('bom.itemTypeFirst')}
              disabled={isLocked || !ItemTypeId}
              optionsFor={itemsFor}
              picked={item}
              idOf={(option) => option.ItemId}
              nameOf={itemText}
              detailOf={(option) => option.UomName}
              onPick={pickItem}
            />
          </Field>
        </>
      )}
      <Field name="BomName" label={t('bom.name')} extra={nameHint}>
        <Input ref={name} maxLength={BOM_NAME_MAX} placeholder={t('bom.namePlaceholder')} />
      </Field>
      <Field
        name="LotSize"
        label={t('bom.lotSize')}
        extra={t('bom.lotHint')}
        rules={[
          ...required('bom.lotSize'),
          {
            validator: (_rule, value) =>
              value === 0 ? Promise.reject(new Error(t('bom.lotZero'))) : Promise.resolve(),
          },
        ]}
      >
        <NumberCell suffix={unitText(unit)} />
      </Field>
      <Field name="IsDefault" label={t('bom.isDefault')} extra={t(defaultHint)}>
        <FieldInput dataType="boolean" disabled={!!row && (row.IsDefault || !row.IsActive)} />
      </Field>
    </FieldSection>
  );
}
