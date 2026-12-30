import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export interface PrintColumn<Line> {
  key: string;
  title: string;
  isNumber?: boolean;
  render: (line: Line, index: number) => ReactNode;
  total?: ReactNode;
}

const numberClass = (column: { isNumber?: boolean }) => (column.isNumber ? 'is-num' : undefined);

export function PrintTable<Line>({
  columns,
  lines,
  hasSerial = true,
  lineClass,
  totalLabel,
}: {
  columns: PrintColumn<Line>[];
  lines: Line[];
  hasSerial?: boolean;
  lineClass?: (line: Line) => string | undefined;
  totalLabel?: string;
}) {
  const { t } = useTranslation();
  const all: PrintColumn<Line>[] = hasSerial
    ? [{ key: 'serial', title: t('table.sl'), render: (_line, index) => index + 1 }, ...columns]
    : columns;
  const firstTotal = all.findIndex((column) => column.total !== undefined);

  return (
    <table>
      <thead>
        <tr>
          {all.map((column) => (
            <th key={column.key} className={numberClass(column)}>
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={index} className={lineClass?.(line)}>
            {all.map((column) => (
              <td key={column.key} className={numberClass(column)}>
                {column.render(line, index)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {firstTotal > 0 && (
        <tfoot>
          <tr>
            <th colSpan={firstTotal}>{totalLabel ?? t('table.total')}</th>
            {all.slice(firstTotal).map((column) => (
              <th key={column.key} className={numberClass(column)}>
                {column.total}
              </th>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  );
}
