import { Button } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionGroup, AppIcon, BottomSheet, usePhoneForm } from '@/shared/ui';
import { LineFields } from './LineFields';
import { LineNotes } from './LineNotes';
import { LinePairs } from './LinePairs';
import type { LineHandlers, LineId, LineLayout } from './types';

export function LineSheet<Line>({
  layout,
  lines,
  openId,
  onChange,
  onOpen,
  onRemove,
  panel,
}: {
  layout: LineLayout<Line>;
  lines: Line[];
  openId: LineId | null;
  onChange: LineHandlers<Line>['onChange'];
  onOpen: LineHandlers<Line>['onOpen'];
  onRemove?: (ids: LineId[]) => void;
  panel?: (line: Line) => ReactNode;
}) {
  const { t } = useTranslation();
  const phoneForm = usePhoneForm();
  const index = lines.findIndex((line) => layout.idOf(line) === openId);
  const line = lines[index];
  const actions = line && layout.actionsOf?.(line);
  const close = () => onOpen(null);
  const step = (by: number, icon: 'arrow-left' | 'right', label: string) => {
    const other = lines[index + by];
    return (
      <Button
        type="text"
        icon={<AppIcon name={icon} />}
        aria-label={label}
        disabled={!other}
        onClick={() => other && onOpen(layout.idOf(other))}
      />
    );
  };

  return (
    <BottomSheet
      open={!!line}
      onClose={close}
      title={line && (layout.titleOf ?? layout.nameOf)(line)}
      subtitle={line && layout.detailOf?.(line)}
      extra={
        !phoneForm &&
        lines.length > 1 && (
          <>
            {step(-1, 'arrow-left', t('document.previousItem'))}
            {step(1, 'right', t('document.nextItem'))}
          </>
        )
      }
      actions={[
        {
          key: 'remove',
          label: t('document.remove'),
          icon: <AppIcon name="delete" />,
          danger: true,
          hidden: !onRemove,
          onClick: () => {
            close();
            onRemove?.([openId!]);
          },
        },
        { key: 'done', label: t('common.done'), variant: 'primary', onClick: close },
      ]}
    >
      {line && (
        <div className="erp-stack" key={openId}>
          {phoneForm ? (
            <>
              <LineNotes layout={layout} line={line} />
              <LinePairs layout={layout} line={line} onChange={onChange} />
            </>
          ) : (
            <LineFields layout={layout} columns={layout.columns} line={line} onChange={onChange} />
          )}
          {!!actions?.length && <ActionGroup actions={actions} size="small" />}
          {panel?.(line)}
        </div>
      )}
    </BottomSheet>
  );
}
