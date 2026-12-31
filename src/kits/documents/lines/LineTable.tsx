import { Checkbox, Pagination } from 'antd';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks';
import { EmptyState, usePhoneForm } from '@/shared/ui';
import { moveInLines } from './line-keys';
import { LineBriefTable } from './LineBriefTable';
import { LineCard } from './LineCard';
import { LinePanel } from './LinePanel';
import { LineRow } from './LineRow';
import { LineSheet } from './LineSheet';
import { readPastedCells } from './paste-lines';
import type { LineId, LineLayout, LinePatches } from './types';

export interface LineFocus {
  id: LineId;
  request: number;
  isEdit?: boolean;
}

export interface LineTableProps<Line> {
  layout: LineLayout<Line>;
  lines: Line[];
  onChange: (id: LineId, patch: Partial<Line>) => void;
  onChangeMany?: (patches: LinePatches<Line>) => void;
  onRemove?: (ids: LineId[]) => void;
  focus?: LineFocus;
  onEnter?: () => void;
  onEnd?: () => void;
  checked?: LineId[];
  onCheckedChange?: (ids: LineId[]) => void;
  panel?: (line: Line) => ReactNode;
  pageSize?: number;
  busy?: boolean;
  pending?: boolean;
  empty?: boolean;
}

export function LineTable<Line>({
  layout,
  lines: all,
  onChange,
  onChangeMany,
  onRemove,
  focus,
  onEnter,
  onEnd,
  checked = [],
  onCheckedChange,
  panel,
  pageSize = all.length,
  busy,
  pending,
  empty = true,
}: LineTableProps<Line>) {
  const { t } = useTranslation();
  const phone = useIsPhone();
  const phoneForm = usePhoneForm();
  const root = useRef<HTMLDivElement>(null);
  const focused = useRef(0);
  const [page, setPage] = useState(1);
  const current = Math.min(page, Math.max(1, Math.ceil(all.length / pageSize)));
  const start = (current - 1) * pageSize;
  const lines = all.slice(start, start + pageSize);
  const [openId, setOpenId] = useState<LineId | null>(null);
  const hasPanel = !!panel || layout.columns.some((column) => column.inPanel);
  const opened = lines.find((line) => layout.idOf(line) === openId);

  const latest = useRef({ checked, onCheckedChange, onRemove });
  latest.current = { checked, onCheckedChange, onRemove };
  const check = useCallback((id: LineId, on: boolean) => {
    const { checked: ids, onCheckedChange: set } = latest.current;
    set?.(on ? [...ids, id] : ids.filter((other) => other !== id));
  }, []);
  const remove = useCallback((id: LineId) => latest.current.onRemove?.([id]), []);

  useEffect(() => {
    if (!focus || focus.request === focused.current) return;
    if (phone) {
      focused.current = focus.request;
      if (focus.isEdit) setOpenId(focus.id);
      return;
    }
    const row = root.current?.querySelector(`[data-line="${CSS.escape(String(focus.id))}"]`);
    if (!row) return;
    focused.current = focus.request;
    row.scrollIntoView({ block: 'nearest' });
    const inputs = [...row.querySelectorAll<HTMLInputElement>('[data-qty] input')];
    (inputs.find((input) => input.value) ?? inputs[0])?.select();
  }, [focus, phone, all]);

  if (!lines.length && !phoneForm)
    return empty ? (
      <EmptyState title={t('document.emptyLines')} description={t('document.emptyLinesHint')} />
    ) : null;

  const pages = (
    <Pagination
      size="small"
      align="end"
      hideOnSinglePage
      showSizeChanger={false}
      current={current}
      pageSize={pageSize}
      total={all.length}
      onChange={setPage}
    />
  );

  if (phone)
    return (
      <>
        {phoneForm ? (
          <LineBriefTable
            layout={layout}
            lines={lines}
            start={start}
            pending={pending}
            busy={busy}
            onOpen={setOpenId}
            onRemove={onRemove}
          />
        ) : (
          <ul className={`erp-line-cards${pending ? ' is-pending' : ''}`} aria-busy={busy}>
            {lines.map((line) => (
              <LineCard
                key={layout.idOf(line)}
                layout={layout}
                line={line}
                onChange={onChange}
                onOpen={setOpenId}
              />
            ))}
          </ul>
        )}
        {pages}
        <LineSheet
          layout={layout}
          lines={lines}
          openId={openId}
          onChange={onChange}
          onOpen={setOpenId}
          onRemove={onRemove}
          panel={panel}
        />
      </>
    );

  return (
    <>
      <div className="erp-line-split" ref={root}>
        <div
          className={`erp-subtable erp-lines${pending ? ' is-pending' : ''}`}
          aria-busy={busy}
          onKeyDown={(event) => moveInLines(event, { onEnter, onEnd })}
          onPaste={(event) => {
            const patches = onChangeMany && readPastedCells(event, layout, lines);
            if (patches) onChangeMany(patches);
          }}
        >
          <table>
            <thead>
              <tr>
                <th>
                  {onCheckedChange ? (
                    <Checkbox
                      aria-label={t('document.selectAll')}
                      checked={checked.length === lines.length}
                      indeterminate={checked.length > 0 && checked.length < lines.length}
                      onChange={(event) =>
                        onCheckedChange(event.target.checked ? lines.map(layout.idOf) : [])
                      }
                    >
                      {t('table.sl')}
                    </Checkbox>
                  ) : (
                    t('table.sl')
                  )}
                </th>
                {!layout.hideItem && <th>{layout.itemLabel ?? t('document.item')}</th>}
                {layout.columns
                  .filter((column) => !column.inPanel)
                  .map((column) => (
                    <th
                      key={column.key}
                      className={column.isNumber || !column.size ? 'erp-lines__num' : undefined}
                    >
                      {column.label}
                    </th>
                  ))}
                {(layout.actionsOf || onRemove) && (
                  <th className="erp-lines__actions" aria-label={t('table.actions')} />
                )}
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => {
                const id = layout.idOf(line);
                return (
                  <LineRow
                    key={id}
                    layout={layout}
                    line={line}
                    serial={start + index + 1}
                    checked={checked.includes(id)}
                    current={hasPanel && id === openId}
                    onChange={onChange}
                    onOpen={setOpenId}
                    onCheck={onCheckedChange && check}
                    onRemove={onRemove && remove}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
        {hasPanel && opened && (
          <LinePanel
            layout={layout}
            line={opened}
            onChange={onChange}
            onClose={() => setOpenId(null)}
          >
            {panel?.(opened)}
          </LinePanel>
        )}
      </div>
      {pages}
    </>
  );
}
