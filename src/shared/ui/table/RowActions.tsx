import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Switch, Tooltip } from 'antd';
import { useTranslation } from 'react-i18next';
import { ActionButton } from '@/shared/ui/actions/ActionButton';
import { useRunAction } from '@/shared/ui/actions/useRunAction';
import type { ActionItem } from '@/shared/ui/actions/types';
import type { RowAction } from './row-actions';

const toItem = ({ inMenu: _inMenu, checked: _checked, ...action }: RowAction): ActionItem => action;

export function RowActions({
  actions,
  compact = false,
}: {
  actions: RowAction[];
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const runAction = useRunAction();
  const visible = actions.filter((action) => !action.hidden);
  const inline = compact ? [] : visible.filter((action) => !action.inMenu);
  const menu = compact ? visible : visible.filter((action) => action.inMenu);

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
