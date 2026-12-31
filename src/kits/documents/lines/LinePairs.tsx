import { LineField, LineValue } from './LineField';
import type { LineHandlers, LineLayout } from './types';

export function LinePairs<Line>({
  layout,
  line,
  onChange,
}: {
  layout: LineLayout<Line>;
  line: Line;
  onChange: LineHandlers<Line>['onChange'];
}) {
  return (
    <div className="erp-pairs">
      {layout.columns.map((column) => (
        <div key={column.key}>
          <span>{column.label}</span>
          <div>
            <LineField layout={layout} column={column} line={line} onChange={onChange} />
            <LineValue column={column} line={line} />
          </div>
        </div>
      ))}
    </div>
  );
}
