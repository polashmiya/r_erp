import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { LineValue } from './LineField';
import { LineNotes } from './LineNotes';
import { isShown, type LineColumn, type LineId, type LineLayout } from './types';

function BriefValue<Line>({ column, line }: { column: LineColumn<Line>; line: Line }) {
  const input = column.input?.(line);
  if (!input) return column.brief?.(line) ?? <LineValue column={column} line={line} />;
  return (
    <span className={input.status === 'error' ? 'erp-brief__wrong' : undefined}>
      {formatQuantity(input.value)}{' '}
      {input.unit?.isAction ? null : (input.unit?.text ?? input.suffix)}
    </span>
  );
}

export function LineBriefTable<Line>({
  layout,
  lines,
  start,
  pending,
  busy,
  onOpen,
  onRemove,
}: {
  layout: LineLayout<Line>;
  lines: Line[];
  start: number;
  pending?: boolean;
  busy?: boolean;
  onOpen: (id: LineId) => void;
  onRemove?: (ids: LineId[]) => void;
}) {
  const { t } = useTranslation();
  const columns = layout.columns.filter(
    (column) =>
      !column.inPanel && (column.input || column.value || column.brief) && isShown(column, lines),
  );

  const classOf = (column: LineColumn<Line>) =>
    [!column.editor && 'erp-lines__num', column.isQty && !onRemove && 'erp-brief__fixed']
      .filter(Boolean)
      .join(' ');

  if (!lines.length) return <div className="erp-brief__none">{t('document.noneYet')}</div>;

  return (
    <div className={`erp-subtable erp-brief${pending ? ' is-pending' : ''}`} aria-busy={busy}>
      <table>
        <thead>
          <tr>
            <th>{t('table.sl')}</th>
            <th>{layout.itemLabel ?? t('document.item')}</th>
            {columns.map((column) => (
              <th key={column.key} className={classOf(column)}>
                {column.label}
              </th>
            ))}
            {onRemove && <th className="erp-brief__fixed is-center">{t('table.actions')}</th>}
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => {
            const id = layout.idOf(line);
            const name = layout.nameOf(line);
            return (
              <tr key={id} data-line={id} onClick={() => onOpen(id)}>
                <td>{start + index + 1}</td>
                <td>
                  <button type="button" className="erp-brief__item">
                    {layout.titleOf?.(line) ?? name}
                  </button>
                  <LineNotes layout={layout} line={line} />
                </td>
                {columns.map((column) => (
                  <td key={column.key} className={classOf(column)}>
                    <BriefValue column={column} line={line} />
                  </td>
                ))}
                {onRemove && (
                  <td className="erp-brief__fixed is-center">
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<AppIcon name="delete" />}
                      aria-label={`${t('document.remove')}: ${name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onRemove([id]);
                      }}
                    />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
