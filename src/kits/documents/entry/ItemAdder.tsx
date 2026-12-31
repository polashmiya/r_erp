import { Checkbox } from 'antd';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NO_ITEM_CLASSES, useItemClassFilters } from '@/kits/lookups';
import { AppSelect, Field, type ActionItem } from '@/shared/ui';
import { useItemSearch } from '../api';
import { ITEM_BROWSE_TOP } from '../constants';
import type { LineLayout } from '../lines/types';
import type { ItemSource, SearchedItem } from '../types';
import { LineAdder } from './LineAdder';

export interface LineMaker<Item, Line> {
  layout: LineLayout<Line>;
  toLine: (item: Item) => Line;
  onAdd: (line: Line) => void;
}

export function ItemAdder<Item extends SearchedItem, Line>({
  source,
  warehouseId,
  waiting,
  maker: { toLine, ...maker },
  tools,
}: {
  source: ItemSource<Item>;
  warehouseId?: number;
  waiting?: string | false;
  maker: LineMaker<Item, Line>;
  tools: ActionItem[];
}) {
  const { t } = useTranslation();
  const id = useId();
  const [classes, setClasses] = useState(NO_ITEM_CLASSES);
  const [supplierOnly, setSupplierOnly] = useState(false);
  const filters = useItemClassFilters(classes);
  const optionsFor = useItemSearch<Item>({
    url: source.url,
    params: supplierOnly ? { ...source.params, supplierId: source.supplierId } : source.params,
    warehouseId,
    classes,
    top: ITEM_BROWSE_TOP,
  });

  return (
    <LineAdder<Item, Line>
      {...maker}
      label={t('document.addItem')}
      waiting={waiting}
      tools={tools}
      search={{
        placeholder: t('document.itemPlaceholder'),
        optionsFor,
        idOf: (item) => item.ItemId,
        nameOf: (item) => item.ItemName,
        detailOf: (item) => source.blockedText?.(item) ?? source.detailOf(item),
        isBlocked: (item) => !!source.blockedText?.(item),
        toLine,
      }}
      onReset={() => {
        setClasses(NO_ITEM_CLASSES);
        setSupplierOnly(false);
      }}
      filters={
        <>
          {filters.map(({ key, label, options, clears = [] }) => (
            <Field key={key} label={label} htmlFor={id + key}>
              <AppSelect
                id={id + key}
                allowClear
                placeholder={t('lookup.select')}
                options={options}
                value={classes[key]}
                onChange={(value) =>
                  setClasses((current) => ({
                    ...current,
                    ...Object.fromEntries(clears.map((name) => [name, null])),
                    [key]: value ?? null,
                  }))
                }
              />
            </Field>
          ))}
          {source.supplierId && (
            <Field className="erp-field-end">
              <Checkbox
                checked={supplierOnly}
                onChange={({ target }) => setSupplierOnly(target.checked)}
              >
                {t('document.supplierItems')}
              </Checkbox>
            </Field>
          )}
        </>
      }
    />
  );
}
