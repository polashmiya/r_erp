import type { ReactNode } from 'react';
import type { RowAction } from '@/shared/ui';

export type LineId = number | string;

export interface LineNote {
  text: ReactNode;
  tone: 'danger' | 'warning' | 'success' | 'secondary';
}

export interface LineInput<Line> {
  value: number | null | undefined;
  patch: (value: number | null) => Partial<Line>;
  max?: number;
  precision?: number;
  disabled?: boolean;
  status?: 'error' | 'warning';
  placeholder?: string;
  suffix?: ReactNode;
  unit?: { text: ReactNode; label: string; patch: Partial<Line>; isAction?: boolean };
}

export type LineColumnSize = 'type' | 'qty' | 'money' | 'amount' | 'pay' | 'item';

export interface LineColumn<Line> {
  key: string;
  label: string;
  size?: LineColumnSize;
  input?: (line: Line) => LineInput<Line> | null;
  editor?: (line: Line, change: (patch: Partial<Line>) => void) => ReactNode;
  value?: (line: Line) => ReactNode;
  brief?: (line: Line) => ReactNode;
  isFor?: (line: Line) => boolean;
  note?: (line: Line) => ReactNode;
  isNumber?: boolean;
  isQty?: boolean;
  isMoney?: boolean;
  isTotal?: boolean;
  isResult?: boolean;
  inPanel?: boolean;
}

export interface LineLayout<Line> {
  itemLabel?: string;
  hideItem?: boolean;
  idOf: (line: Line) => LineId;
  nameOf: (line: Line) => string;
  titleOf?: (line: Line) => ReactNode;
  detailOf?: (line: Line) => ReactNode;
  notesOf?: (line: Line) => LineNote[];
  cardOf?: (line: Line) => ReactNode;
  columns: LineColumn<Line>[];
  actionsOf?: (line: Line) => RowAction[];
}

export const isShown = <Line>({ isFor }: LineColumn<Line>, lines: Line[]) =>
  !isFor || lines.some(isFor);

export type LinePatches<Line> = ReadonlyMap<LineId, Partial<Line>>;

export interface LineHandlers<Line> {
  onChange: (id: LineId, patch: Partial<Line>) => void;
  onOpen: (id: LineId | null) => void;
  onCheck?: (id: LineId, checked: boolean) => void;
  onRemove?: (id: LineId) => void;
}
