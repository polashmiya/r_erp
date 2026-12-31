import { Button, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui';
import { formatQuantity } from '@/shared/utils';
import { LineValue } from './LineField';
import type { LineColumn, LineId, LineLayout } from './types';

function BriefValue<Line>({ column, line }: { column: LineColumn<Line>; line: Line }) {
  const input = column.input?.(line);
  if (!input) return <LineValue column={column} line={line} />;
  return (
    <span className={input.status === 'error' ? 'erp-brief__wrong' : undefined}>
      {formatQuantity(input.value)} {input.unit?.text}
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
  const columns = layout.columns.filter((column) => !column.inPanel);

  if (!lines.length) return <div className="erp-brief__none">{t('document.noneYet')}</div>;

  return (
    <div className={`erp-subtable erp-brief${pending ? ' is-pending' : ''}`} aria-busy={busy}>
      <table>
        <thead>
          <tr>
            <th>{t('table.sl')}</th>
            <th>{layout.itemLabel ?? t('document.item')}</th>
            {columns.map((column) => (
              <th key={column.key} className="erp-lines__num">
                {column.label}
              </th>
            ))}
            {onRemove && <th className="erp-brief__actions">{t('table.actions')}</th>}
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
                    {name}
                  </button>
                  {layout.notesOf?.(line).map((note, place) => (
                    <Typography.Text key={place} type={note.tone} className="erp-line__note">
                      {note.text}
                    </Typography.Text>
                  ))}
                </td>
                {columns.map((column) => (
                  <td key={column.key} className="erp-lines__num">
                    <BriefValue column={column} line={line} />
                  </td>
                ))}
                {onRemove && (
                  <td className="erp-brief__actions">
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
