import { App } from 'antd';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUndoMessage } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { roundAmount } from '../constants';
import type { LineFocus } from './LineTable';
import type { LineId, LineLayout, LinePatches } from './types';

export interface LinesOptions<Line> {
  layout: LineLayout<Line>;
  lines: Line[];
  onChange?: (lines: Line[]) => void;
  qtyKey: Extract<keyof Line, string>;
  append?: boolean;
}

export function useLines<Line extends object>(options: LinesOptions<Line>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const showUndo = useUndoMessage();
  const [focus, setFocus] = useState<LineFocus>({ id: 0, request: 0 });
  const [checked, setChecked] = useState<LineId[]>([]);
  const latest = useRef(options);
  latest.current = options;

  const update = useCallback((next: (lines: Line[]) => Line[]) => {
    latest.current.onChange?.(next(latest.current.lines));
  }, []);

  const changeMany = useCallback(
    (patches: LinePatches<Line>) => {
      const { idOf } = latest.current.layout;
      update((lines) =>
        lines.map((line) => {
          const patch = patches.get(idOf(line));
          return patch ? { ...line, ...patch } : line;
        }),
      );
    },
    [update],
  );

  const change = useCallback(
    (id: LineId, patch: Partial<Line>) => changeMany(new Map([[id, patch]])),
    [changeMany],
  );

  const focusOn = (id: LineId, isEdit = false) =>
    setFocus(({ request }) => ({ id, isEdit, request: request + 1 }));

  const remove = (ids: LineId[], onUndo?: () => void) => {
    const { lines, layout } = latest.current;
    const gone = lines
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => ids.includes(layout.idOf(line)));
    const [first] = gone;
    if (!first) return;
    update((all) => all.filter((line) => !ids.includes(layout.idOf(line))));
    setChecked((all) => all.filter((id) => !ids.includes(id)));
    showUndo(
      gone.length === 1
        ? t('document.removedOne', { name: layout.nameOf(first.line) })
        : t('document.removedCount', { count: gone.length }),
      () => {
        update((all) => {
          const next = [...all];
          gone.forEach(({ line, index }) => next.splice(index, 0, line));
          return next;
        });
        onUndo?.();
      },
    );
  };

  const add = (added: Line[]) => {
    const { lines, layout, qtyKey, append } = latest.current;
    const [first] = added;
    if (!first) return;
    const { idOf, nameOf } = layout;
    const extra = new Map(added.map((line) => [idOf(line), Number(line[qtyKey] ?? 0)]));
    const isKnown = (line: Line) => lines.some((other) => idOf(other) === idOf(line));
    const raised = (line: Line) =>
      roundAmount(Number(line[qtyKey] ?? 0) + (extra.get(idOf(line)) ?? 0));
    const kept = lines.map((line) =>
      extra.get(idOf(line)) ? { ...line, [qtyKey]: raised(line) } : line,
    );
    const fresh = added.filter((line) => !isKnown(line));
    update(() => (append ? [...kept, ...fresh] : [...fresh, ...kept]));

    if (added.length > 1) void message.success(t('document.addedCount', { count: added.length }));
    else if (!fresh.length) {
      const known = kept.find((line) => idOf(line) === idOf(first))!;
      const name = nameOf(first);
      void message.info(
        extra.get(idOf(first))
          ? t('document.qtyRaised', { name, qty: formatQuantity(Number(known[qtyKey])) })
          : t('document.alreadyAdded', { name }),
      );
    }
    focusOn(idOf(first));
  };

  const table = {
    layout: options.layout,
    lines: options.lines,
    focus,
    onChange: change,
    onChangeMany: changeMany,
    onRemove: remove,
  };

  return { table, focusOn, checked, setChecked, update, change, remove, add };
}
