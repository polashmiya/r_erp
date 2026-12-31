import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionGroup, AppIcon, BottomSheet } from '@/shared/ui';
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
  const line = lines.find((other) => layout.idOf(other) === openId);
  const actions = line && layout.actionsOf?.(line);
  const close = () => onOpen(null);

  return (
    <BottomSheet
      open={!!line}
      onClose={close}
      title={line && (layout.titleOf ?? layout.nameOf)(line)}
      subtitle={line && layout.detailOf?.(line)}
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
          <LineNotes layout={layout} line={line} />
          <LinePairs layout={layout} line={line} onChange={onChange} />
          {!!actions?.length && <ActionGroup actions={actions} size="small" />}
          {panel?.(line)}
        </div>
      )}
    </BottomSheet>
  );
}
