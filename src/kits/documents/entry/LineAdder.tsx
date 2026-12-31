import { App, Button, Input } from 'antd';
import { useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDisclosure } from '@/shared/hooks';
import { ActionSheet, AppIcon, BottomSheet, Field, FieldGrid, type ActionItem } from '@/shared/ui';
import { LineField, LineValue } from '../lines/LineField';
import { isShown, type LineLayout } from '../lines/types';
import { SearchBox, type SearchBoxProps } from '../SearchBox';

export interface LineSearch<Row, Line> extends Omit<
  SearchBoxProps<Row>,
  'ref' | 'id' | 'label' | 'picked' | 'onPick' | 'onClear'
> {
  toLine: (row: Row) => Line;
}

export interface LineAdderProps<Row, Line> {
  label: string;
  waiting?: string | false;
  tools?: ActionItem[];
  layout: LineLayout<Line>;
  search?: LineSearch<Row, Line>;
  newLine?: () => Line;
  filters?: ReactNode;
  onReset?: () => void;
  onAdd: (line: Line) => void;
}

export function LineAdder<Row, Line>({
  label,
  waiting,
  tools = [],
  layout,
  search,
  newLine,
  filters,
  onReset,
  onAdd,
}: LineAdderProps<Row, Line>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const id = useId();
  const sheet = useDisclosure();
  const [picked, setPicked] = useState<Row>();
  const [line, setLine] = useState<Line>();
  const [missing, setMissing] = useState(false);
  const [added, setAdded] = useState<string>();
  const itemLabel = layout.itemLabel ?? t('document.item');
  const { toLine, ...searchProps } = search ?? {};
  const columns = layout.columns.filter(
    (column) => !column.inPanel && !column.isResult && isShown(column, line ? [line] : []),
  );

  const reset = () => {
    setPicked(undefined);
    setLine(newLine?.());
    setMissing(false);
    onReset?.();
  };
  const open = () => {
    reset();
    setAdded(undefined);
    sheet.onOpen();
  };
  const add = () => {
    if (!line) return setMissing(true);
    const problem = layout.notesOf?.(line).find((note) => note.tone === 'danger');
    if (problem) return void message.error(problem.text);
    onAdd(line);
    setAdded(layout.nameOf(line));
    reset();
  };

  return (
    <>
      <div className="erp-brief__tools">
        <Button
          block
          size="large"
          icon={<AppIcon name="plus" />}
          disabled={!!waiting}
          onClick={open}
        >
          {label}
        </Button>
        {!!tools.length && <ActionSheet title={label} actions={tools} />}
      </div>
      {waiting && <span className="erp-cell-sub">{waiting}</span>}
      <BottomSheet
        open={sheet.open}
        onClose={sheet.onClose}
        title={label}
        actions={[
          { key: 'done', label: t('common.done'), onClick: sheet.onClose },
          { key: 'add', label: t('document.add'), variant: 'primary', onClick: add },
        ]}
      >
        <div className="erp-form erp-form-item-add">
          {added && (
            <p role="status" className="erp-brief__added">
              <AppIcon name="check" />
              {t('document.addedNow', { name: added })}
            </p>
          )}
          <FieldGrid columns={2}>
            {filters}
            {search && toLine && (
              <Field
                wide
                required
                label={itemLabel}
                htmlFor={id}
                validateStatus={missing ? 'error' : undefined}
                help={missing ? t('field.required', { label: itemLabel }) : undefined}
              >
                <SearchBox<Row>
                  {...(searchProps as Omit<LineSearch<Row, Line>, 'toLine'>)}
                  id={id}
                  label={itemLabel}
                  picked={picked}
                  onPick={(row) => {
                    setPicked(row);
                    setLine(toLine(row));
                    setMissing(false);
                  }}
                />
              </Field>
            )}
            {columns.map((column) => (
              <Field key={column.key} label={column.label}>
                {line && (column.input?.(line) || column.editor) ? (
                  <LineField
                    layout={layout}
                    column={column}
                    line={line}
                    onChange={(_id, patch) => setLine({ ...line, ...patch })}
                  />
                ) : line ? (
                  <div className="erp-read-box">
                    <LineValue column={column} line={line} />
                  </div>
                ) : (
                  <Input disabled aria-label={column.label} />
                )}
              </Field>
            ))}
          </FieldGrid>
        </div>
      </BottomSheet>
    </>
  );
}
