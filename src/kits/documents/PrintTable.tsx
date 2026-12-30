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
}: {
  columns: PrintColumn<Line>[];
  lines: Line[];
}) {
  const { t } = useTranslation();
  const all: PrintColumn<Line>[] = [
    { key: 'serial', title: t('table.sl'), render: (_line, index) => index + 1 },
    ...columns,
  ];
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
          <tr key={index}>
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
            <th colSpan={firstTotal}>{t('table.total')}</th>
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
