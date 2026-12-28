import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { usePermission } from '@/shared/session';
import { AppIcon, type ActionItem } from '@/shared/ui';
import {
  PAYMENT_BY_GRN_CREATE,
  SUPPLIER_DUE_INVOICES,
  SUPPLIER_PAYMENT,
  SUPPLIER_PAYMENT_PAID,
} from '../constants';

const LISTS = {
  supplierDue: SUPPLIER_PAYMENT,
  supplierPaid: SUPPLIER_PAYMENT_PAID,
  supplierInvoice: SUPPLIER_DUE_INVOICES,
};

export function useListProps(text: keyof typeof LISTS) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(SUPPLIER_PAYMENT);
  const newAction: ActionItem = {
    key: 'new',
    label: t('supplierPayment.payGrns'),
    icon: <AppIcon name="plus" />,
    variant: 'primary',
    hidden: !access.create,
    onClick: () => navigate(PAYMENT_BY_GRN_CREATE),
  };

  return {
    text,
    newAction,
    totalsLabel: t('supplierPayment.pageTotal'),
    summary: (
      <Segmented
        className="erp-tabs"
        value={LISTS[text]}
        options={Object.entries(LISTS).map(([key, value]) => ({ value, label: t(`${key}.tab`) }))}
        onChange={(path) => void navigate(path)}
      />
    ),
  };
}
