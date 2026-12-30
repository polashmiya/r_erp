import { Button, type ButtonProps } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ActionItem } from '@/shared/ui/actions/types';
import { useRunAction } from '@/shared/ui/actions/useRunAction';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { BottomSheet } from './BottomSheet';

export interface ActionSheetProps {
  title: ReactNode;
  actions: ActionItem[];
  label?: string;
  icon?: ReactNode;
  type?: ButtonProps['type'];
  current?: string;
}

export function ActionSheet({
  title,
  actions,
  label,
  icon = <AppIcon name="more" />,
  type = 'default',
  current,
}: ActionSheetProps) {
  const { t } = useTranslation();
  const run = useRunAction();
  const [open, setOpen] = useState(false);

  return (
    <span className="erp-contents" onClick={(event) => event.stopPropagation()}>
      <Button
        type={type}
        icon={icon}
        aria-label={label ?? t('common.moreActions')}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      />
      <BottomSheet open={open} onClose={() => setOpen(false)} title={title}>
        <div className="erp-asheet">
          {actions
            .filter((action) => !action.hidden && !action.divider)
            .map((action) => (
              <button
                key={action.key}
                type="button"
                className={`erp-asheet__item${action.danger ? ' is-danger' : ''}`}
                disabled={action.disabled || action.loading}
                aria-current={action.key === current}
                onClick={() => {
                  setOpen(false);
                  void run(action);
                }}
              >
                {action.icon}
                <span className="erp-asheet__text">
                  {action.label}
                  {action.description && (
                    <span className="erp-foptions__detail">{action.description}</span>
                  )}
                </span>
                {action.key === current && <AppIcon name="check" />}
              </button>
            ))}
        </div>
      </BottomSheet>
    </span>
  );
}
