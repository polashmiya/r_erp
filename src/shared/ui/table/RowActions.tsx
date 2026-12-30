import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Switch, Tooltip } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { ActionButton } from '@/shared/ui/actions/ActionButton';
import { useRunAction } from '@/shared/ui/actions/useRunAction';
import type { ActionItem } from '@/shared/ui/actions/types';
import { ActionSheet } from '@/shared/ui/overlays/ActionSheet';
import type { RowAction } from './row-actions';

const toItem = ({ inMenu: _inMenu, checked: _checked, ...action }: RowAction): ActionItem => action;

export function RowActions({ actions, title }: { actions: RowAction[]; title?: ReactNode }) {
  const { t } = useTranslation();
  const runAction = useRunAction();
  const phone = useIsPhone();
  const visible = actions.filter((action) => !action.hidden);
  const inline = visible.filter((action) => !action.inMenu);
  const menu = visible.filter((action) => action.inMenu);

  if (phone)
    return visible.length > 0 ? (
      <ActionSheet type="text" title={title ?? t('table.actions')} actions={visible.map(toItem)} />
    ) : null;

  return (
    <div className="erp-row-actions">
      {inline.map((action) =>
        action.checked === undefined ? (
          <ActionButton
            key={action.key}
            size="small"
            action={{ ...toItem(action), variant: 'text', iconOnly: true }}
          />
        ) : (
          <Tooltip key={action.key} title={action.label}>
            <Switch
              size="small"
              checked={action.checked}
              disabled={action.disabled}
              aria-label={action.label}
              onClick={(_checked, event) => {
                event.stopPropagation();
                void runAction(toItem(action));
              }}
            />
          </Tooltip>
        ),
      )}
      {menu.length > 0 && (
        <ActionButton
          size="small"
          action={{
            key: 'more',
            label: t('table.moreActions'),
            icon: <AppIcon name="more" />,
            variant: 'text',
            iconOnly: true,
            menu: menu.map(toItem),
          }}
        />
      )}
    </div>
  );
}
