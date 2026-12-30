import { DescriptionList } from '@/shared/ui';
import { LineField, LineValue } from './LineField';
import type { LineColumn, LineHandlers, LineLayout } from './types';

export function LineFields<Line>({
  layout,
  columns,
  line,
  onChange,
}: {
  layout: LineLayout<Line>;
  columns: LineColumn<Line>[];
  line: Line;
  onChange: LineHandlers<Line>['onChange'];
}) {
  const inputs = columns.filter((column) => column.input?.(line) || column.editor);
  const values = columns.filter((column) => !inputs.includes(column) && column.value);

  return (
    <>
      {inputs.length > 0 && (
        <div className="erp-line__fields">
          {inputs.map((column) => (
            <div key={column.key} className="erp-line__field">
              <span className="erp-cell-sub">{column.label}</span>
              <LineField layout={layout} column={column} line={line} onChange={onChange} />
              <LineValue column={column} line={line} />
            </div>
          ))}
        </div>
      )}
      <DescriptionList
        columns={2}
        items={values.map((column) => ({
          key: column.key,
          label: column.label,
          value: <LineValue column={column} line={line} />,
        }))}
      />
    </>
  );
}
