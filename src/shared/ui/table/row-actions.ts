import type { ReactNode } from 'react';
import type { ActionConfirm } from '@/shared/ui/actions/types';
import type { StatusTone } from '@/shared/ui/data-display/StatusTag';
import {
  ROW_ACTION_FALLBACK,
  ROW_ACTION_MAIN,
  ROW_ACTION_MAX,
  ROW_ACTION_PADDING,
  ROW_ACTION_SIZE,
} from './constants';

export interface RowAction {
  key: string;
  label: string;
  icon?: ReactNode;
  hidden?: boolean;
  inMenu?: boolean;
  danger?: boolean;
  tone?: StatusTone;
  checked?: boolean;
  disabled?: boolean;
  confirm?: ActionConfirm;
  onClick: () => unknown;
}

export function foldActions(actions: RowAction[]): RowAction[] {
  const inline = actions.filter((action) => !action.hidden && !action.inMenu);
  if (inline.length <= ROW_ACTION_MAX) return actions;
  const isMain = ({ key }: RowAction) => ROW_ACTION_MAIN.includes(key);
  const kept = [...inline.filter(isMain), ...inline.filter((action) => !isMain(action))].slice(
    0,
    ROW_ACTION_MAX - 1,
  );
  return actions.map((action) => (kept.includes(action) ? action : { ...action, inMenu: true }));
}

export function rowActionsWidth(actions?: RowAction[]) {
  const visible = actions?.filter((action) => !action.hidden);
  const buttons = visible
    ? visible.filter((action) => !action.inMenu).length +
      (visible.some((action) => action.inMenu) ? 1 : 0)
    : ROW_ACTION_FALLBACK;
  return buttons * ROW_ACTION_SIZE + ROW_ACTION_PADDING;
}
