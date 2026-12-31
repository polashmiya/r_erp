import { Drawer } from 'antd';
import type { ReactNode } from 'react';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import type { ActionItem } from '@/shared/ui/actions/types';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  lead?: ReactNode;
  extra?: ReactNode;
  actions?: ActionItem[];
  footerLead?: ReactNode;
  full?: boolean;
  back?: boolean;
  children: ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  lead,
  extra,
  actions,
  footerLead,
  full,
  back,
  children,
}: BottomSheetProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      size={full ? '100%' : 'auto'}
      destroyOnHidden
      push={false}
      className={`erp-sheet${full ? ' is-full' : ''}`}
      closable={{
        placement: back ? 'start' : 'end',
        closeIcon: back && <AppIcon name="arrow-left" />,
      }}
      title={
        <div className="erp-sheet__head">
          {lead}
          <div className="erp-overlay__title">
            <span>{title}</span>
            {subtitle && <span className="erp-overlay__sub">{subtitle}</span>}
          </div>
          {extra && extra}
        </div>
      }
      footer={
        actions?.length ? (
          <div className="erp-sheet__bar">
            {footerLead}
            <ActionGroup actions={actions} className="erp-sheet__foot" />
          </div>
        ) : undefined
      }
    >
      {children}
    </Drawer>
  );
}
