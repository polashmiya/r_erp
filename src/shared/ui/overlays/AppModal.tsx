import { Modal } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { sizes } from '@/shared/theme/design-tokens';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import type { ActionItem } from '@/shared/ui/actions/types';
import { usePhoneForm } from '@/shared/ui/fields/phone-form';
import { ActionSheet } from './ActionSheet';
import { BottomSheet } from './BottomSheet';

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

  if (phoneForm)
    return (
      <BottomSheet
        full
        back
        open={open}
        onClose={onClose}
        title={title}
        subtitle={subtitle}
        footerLead={
          more.length > 0 && <ActionSheet title={t('common.moreActions')} actions={more} />
        }
        actions={hideFooter ? undefined : footer.filter((action) => action.key !== 'cancel')}
      >
        {children}
      </BottomSheet>
    );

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
