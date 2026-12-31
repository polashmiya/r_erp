import { describe, expect, it } from 'vitest';
import { foldActions, rowActionsWidth, type RowAction } from './row-actions';

const action = (key: string, more: Partial<RowAction> = {}): RowAction => ({
  key,
  label: key,
  onClick: () => undefined,
  ...more,
});
const shown = (actions: RowAction[]) =>
  actions.filter((one) => !one.hidden && !one.inMenu).map((one) => one.key);

describe('row actions', () => {
  it('leaves up to three buttons as they are', () => {
    const actions = [action('view'), action('print'), action('edit', { hidden: true })];
    expect(foldActions(actions)).toBe(actions);
  });

  it('keeps view and edit and folds the rest into the menu', () => {
    const actions = foldActions(
      ['view', 'print', 'edit', 'receive', 'delete'].map((key) => action(key)),
    );
    expect(shown(actions)).toEqual(['view', 'edit']);
    expect(rowActionsWidth(actions)).toBe(rowActionsWidth([action('a'), action('b'), action('c')]));
  });

  it('keeps approve in view on an approval list', () => {
    const actions = foldActions(['view', 'review', 'approve', 'reject'].map((key) => action(key)));
    expect(shown(actions)).toEqual(['view', 'approve']);
  });
});
