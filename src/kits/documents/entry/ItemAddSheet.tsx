import { useQuery } from '@tanstack/react-query';
import { App, Checkbox, Input } from 'antd';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NO_ITEM_CLASSES, useItemClassFilters } from '@/kits/lookups';
import type { ApiError } from '@/shared/api';
import { useDebouncedValue } from '@/shared/hooks';
import { AppIcon, AppSelect, BottomSheet, Field, FieldGrid } from '@/shared/ui';
import { useItemSearch } from '../api';
import { ITEM_BROWSE_TOP } from '../constants';
import { LineField, LineValue } from '../lines/LineField';
import type { LineLayout } from '../lines/types';
import type { ItemSource, SearchedItem } from '../types';

export interface LineMaker<Item, Line> {
  layout: LineLayout<Line>;
  toLine: (item: Item) => Line;
  onAdd: (line: Line) => void;
}

export function ItemAddSheet<Item extends SearchedItem, Line>({
  open,
  onClose,
  source,
  warehouseId,
  maker: { layout, toLine, onAdd },
}: {
  open: boolean;
  onClose: () => void;
  source: ItemSource<Item>;
  warehouseId?: number;
  maker: LineMaker<Item, Line>;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const id = useId();
  const [classes, setClasses] = useState(NO_ITEM_CLASSES);
  const [supplierOnly, setSupplierOnly] = useState(false);
  const [term, setTerm] = useState('');
  const [line, setLine] = useState<Line>();
  const [missing, setMissing] = useState(false);
  const [added, setAdded] = useState<string>();

  const filters = useItemClassFilters(classes);
  const search = useDebouncedValue(term.trim());
  const optionsFor = useItemSearch<Item>({
    url: source.url,
    params: supplierOnly ? { ...source.params, supplierId: source.supplierId } : source.params,
    warehouseId,
    classes,
    top: ITEM_BROWSE_TOP,
  });
  const found = useQuery<Item[], ApiError>({ ...optionsFor(search), enabled: open });
  const items = (term.trim() === search && found.data) || [];

  const clear = () => {
    setClasses(NO_ITEM_CLASSES);
    setSupplierOnly(false);
    setLine(undefined);
    setMissing(false);
  };
  const close = () => {
    clear();
    setAdded(undefined);
    onClose();
  };
  const pick = (item?: Item) => {
    const blocked = item && source.blockedText?.(item);
    if (blocked) void message.warning(blocked);
    else {
      setLine(item && toLine(item));
      setMissing(false);
    }
  };
  const add = () => {
    if (!line) return setMissing(true);
    const problem = layout.notesOf?.(line).find((note) => note.tone === 'danger');
    if (problem) return void message.error(problem.text);
    onAdd(line);
    setAdded(layout.nameOf(line));
    clear();
  };

  return (
    <BottomSheet
      open={open}
      onClose={close}
      title={t('document.addItem')}
      actions={[
        { key: 'done', label: t('common.done'), onClick: close },
        { key: 'add', label: t('document.add'), variant: 'primary', onClick: add },
      ]}
    >
      <div className="erp-form erp-form-item-add">
        {added && (
          <p role="status" className="erp-brief__added">
            <AppIcon name="check" />
            {t('document.addedNow', { name: added })}
          </p>
        )}
        <FieldGrid columns={2}>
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
          <Field
            wide
            required
            label={t('document.item')}
            htmlFor={`${id}item`}
            validateStatus={missing ? 'error' : undefined}
            help={missing ? t('field.required', { label: t('document.item') }) : undefined}
          >
            <AppSelect
              id={`${id}item`}
              placeholder={t('document.itemPlaceholder')}
              value={line && Number(layout.idOf(line))}
              labelRender={() => line && layout.nameOf(line)}
              loading={found.isFetching}
              notFoundContent={found.error?.message}
              options={items.map((item) => ({
                value: item.ItemId,
                label: item.ItemName,
                detail: source.blockedText?.(item) ?? source.detailOf(item),
                item,
              }))}
              onSearch={setTerm}
              onChange={(_value, option) => pick(Array.isArray(option) ? undefined : option?.item)}
            />
          </Field>
          {layout.columns
            .filter((column) => !column.inPanel)
            .map((column) => (
              <Field key={column.key} label={column.label}>
                {line && (column.input?.(line) || column.editor) ? (
                  <LineField
                    layout={layout}
                    column={column}
                    line={line}
                    onChange={(_id, patch) => setLine({ ...line, ...patch })}
                  />
                ) : line ? (
                  <div className="erp-read-box">
                    <LineValue column={column} line={line} />
                  </div>
                ) : (
                  <Input disabled aria-label={column.label} />
                )}
              </Field>
            ))}
        </FieldGrid>
      </div>
    </BottomSheet>
  );
}
