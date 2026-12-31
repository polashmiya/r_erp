import { Button, Form, type RefSelectProps } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  isPastedTable,
  LineAdder,
  LineTable,
  PasteItems,
  SearchBox,
  useLines,
  type LineId,
} from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { AppIcon, usePhoneForm } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import { useBomSearch } from '../api';
import { BOM_API } from '../constants';
import { toMaterialLine, toPastedLine, withoutMaterials } from '../request';
import { itemText, unitText } from '../texts';
import type { BomFormValues, BomItemOptionDto, BomMaterialLineDto, MaterialLine } from '../types';
import { useMaterialLayout } from './useMaterialLayout';

const NO_LINES: MaterialLine[] = [];

export function MaterialLines({
  value: lines = NO_LINES,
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
  const form = Form.useFormInstance<BomFormValues>();
  const search = useRef<RefSelectProps>(null);
  const paste = useDisclosure();
  const [pasted, setPasted] = useState('');
  const optionsFor = useBomSearch<BomItemOptionDto>(BOM_API.materials, { targetItemId });
  const phoneForm = usePhoneForm();
  const layout = useMaterialLayout(results, lines, showErrors);
  const { table, add } = useLines({ layout, lines, onChange, qtyKey: 'Quantity', append: true });
  const isAdded = (item: BomItemOptionDto) => lines.some((line) => line.ItemId === item.ItemId);

  const remove = (ids: LineId[]) => {
    const outputs = form.getFieldValue('outputs');
    form.setFieldValue('outputs', withoutMaterials(outputs, ids));
    table.onRemove(ids, () => form.setFieldValue('outputs', outputs));
  };

  const openPaste = (text = '') => {
    setPasted(text);
    paste.onOpen();
  };

  const materials = {
    optionsFor,
    idOf: (item: BomItemOptionDto) => item.ItemId,
    nameOf: itemText,
    detailOf: (item: BomItemOptionDto) =>
      [
        item.ItemTypeName,
        item.MetalName,
        `${formatMoney(item.UnitCost)} / ${unitText(item.UomName)}`,
      ]
        .filter(Boolean)
        .join(' · '),
    codesOf: (item: BomItemOptionDto) => [item.ItemCode],
    tagOf: (item: BomItemOptionDto) => isAdded(item) && t('document.added'),
  };

  return (
    <div className="erp-stack">
      {phoneForm && (
        <LineAdder<BomItemOptionDto, MaterialLine>
          label={t('bom.addMaterial')}
          tools={[
            {
              key: 'paste',
              label: t('document.paste'),
              icon: <AppIcon name="copy" />,
              onClick: () => openPaste(),
            },
          ]}
          layout={layout}
          search={{
            ...materials,
            placeholder: t('document.itemPlaceholder'),
            isBlocked: isAdded,
            toLine: toMaterialLine,
          }}
          onAdd={(line) => add([line])}
        />
      )}
      <LineTable {...table} onRemove={remove} onEnd={() => search.current?.focus()} />
      {!phoneForm && (
        <div
          className="erp-lines__tools"
          onPaste={(event) => {
            const text = event.clipboardData.getData('text');
            if (!isPastedTable(text)) return;
            event.preventDefault();
            openPaste(text);
          }}
        >
          <SearchBox<BomItemOptionDto>
            {...materials}
            ref={search}
            label={t('bom.materialSearch')}
            placeholder={t('bom.materialPlaceholder')}
            takesQty
            onPick={(item, qty) => add([{ ...toMaterialLine(item), Quantity: qty ?? null }])}
          />
          <Button icon={<AppIcon name="copy" />} onClick={() => openPaste()}>
            {t('document.paste')}
          </Button>
        </div>
      )}
      <PasteItems<BomItemOptionDto>
        open={paste.open}
        text={pasted}
        hint={t('bom.pasteHint')}
        onText={setPasted}
        optionsFor={optionsFor}
        isAdded={isAdded}
        onAdd={(rows) => add(rows.map(({ item, numbers }) => toPastedLine(item, numbers)))}
        onClose={paste.onClose}
      />
    </div>
  );
}
