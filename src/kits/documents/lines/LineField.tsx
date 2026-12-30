import { Button, Space, Tooltip } from 'antd';
import { NumberCell } from '../NumberCell';
import type { LineColumn, LineHandlers, LineLayout } from './types';

export function LineField<Line>({
  layout,
  column,
  line,
  onChange,
}: {
  layout: LineLayout<Line>;
  column: LineColumn<Line>;
  line: Line;
  onChange: LineHandlers<Line>['onChange'];
}) {
  const input = column.input?.(line);
  const change = (next: Partial<Line>) => onChange(layout.idOf(line), next);
  if (!input) return column.editor?.(line, change);
  const { patch, unit, ...props } = input;
  const label = `${column.label}: ${layout.nameOf(line)}`;
  const cell = (
    <NumberCell {...props} aria-label={label} onChange={(value) => change(patch(value))} />
  );
  if (!unit) return cell;

  return (
    <Space.Compact block>
      {cell}
      <Tooltip title={unit.label}>
        <Button
          tabIndex={-1}
          disabled={props.disabled}
          aria-label={`${label}: ${unit.label}`}
          onClick={() => change(unit.patch)}
        >
          {unit.text}
        </Button>
      </Tooltip>
    </Space.Compact>
  );
}

export function LineValue<Line>({ column, line }: { column: LineColumn<Line>; line: Line }) {
  const value = column.value?.(line);
  const note = column.note?.(line);
  return (
    <>
      {column.isTotal ? <strong>{value}</strong> : value}
      {note && <div className="erp-cell-sub">{note}</div>}
    </>
  );
}
