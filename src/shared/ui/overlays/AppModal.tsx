import { Modal } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { sizes } from '@/shared/theme/design-tokens';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import type { ActionItem } from '@/shared/ui/actions/types';
import { usePhoneForm } from '@/shared/ui/fields/phone-form';
import { ActionSheet } from './ActionSheet';
import { BottomSheet } from './BottomSheet';

const SHEET_BUTTONS = 2;

export type OverlaySize = 'sm' | 'md' | 'lg';

export interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  size?: OverlaySize | 'xl';
  actions?: ActionItem[];
  more?: ActionItem[];
  onOk?: () => unknown;
  okText?: string;
  okLoading?: boolean;
  okDisabled?: boolean;
  danger?: boolean;
  hideFooter?: boolean;
  children: ReactNode;
}

export function AppModal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  actions,
  more = [],
  onOk,
  okText,
  okLoading,
  okDisabled,
  danger,
  hideFooter,
  children,
}: AppModalProps) {
  const { t } = useTranslation();
  const phoneForm = usePhoneForm();
  const phone = useIsPhone() || phoneForm;
  const full = phoneForm || size !== 'sm';
  const footer: ActionItem[] = actions ?? [
    { key: 'cancel', label: t('common.cancel'), variant: 'text', onClick: onClose },
    {
      key: 'ok',
      label: okText ?? t('common.save'),
      variant: danger ? 'danger' : 'primary',
      onClick: onOk,
      loading: okLoading,
      disabled: okDisabled,
      hidden: !onOk,
    },
  ];

  if (phone) {
    const buttons = footer.filter((action) => !action.hidden && action.onClick !== onClose);
    const folded = [...buttons.slice(0, -SHEET_BUTTONS), ...more];
    return (
      <BottomSheet
        full={full}
        back={full}
        open={open}
        onClose={onClose}
        title={title}
        subtitle={subtitle}
        footerLead={
          folded.length > 0 && <ActionSheet title={t('common.moreActions')} actions={folded} />
        }
        actions={hideFooter ? undefined : buttons.slice(-SHEET_BUTTONS)}
      >
        {children}
      </BottomSheet>
    );
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={sizes.modal[size]}
      centered
      destroyOnHidden
      className="erp-modal"
      title={
        <div className="erp-overlay__title">
          <span>{title}</span>
          {subtitle && <span className="erp-overlay__sub">{subtitle}</span>}
        </div>
      }
      footer={hideFooter ? null : <ActionGroup actions={footer} className="erp-overlay__footer" />}
    >
      {children}
    </Modal>
  );
}
