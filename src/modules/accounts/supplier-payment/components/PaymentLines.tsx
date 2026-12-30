import { Skeleton } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LineTable } from '@/kits/documents';
import { ActionGroup, AppIcon, EmptyState } from '@/shared/ui';
import { mergeLines, payAll, withAmounts } from '../calculation';
import { GRN_PAGE_SIZE, PAYABLE_MAX } from '../constants';
import type { PayableGrnDto, PaymentLine, PaymentMode } from '../types';
import { usePaymentLayout } from './usePaymentLayout';

const NO_LINES: PaymentLine[] = [];
const NO_GRNS: PayableGrnDto[] = [];

export interface PaymentLinesProps {
  value?: PaymentLine[];
  onChange?: (lines: PaymentLine[]) => void;
  grns?: PayableGrnDto[];
  loading?: boolean;
  stale?: boolean;
  pending?: boolean;
  error?: string;
  mode: PaymentMode;
  hasAdjustment: boolean;
  showSupplier: boolean;
  filters: ReactNode;
}

export function PaymentLines({
  value: chosen = NO_LINES,
  onChange,
  grns = NO_GRNS,
  loading,
  stale,
  pending,
  error,
  mode,
  hasAdjustment,
  showSupplier,
  filters,
}: PaymentLinesProps) {
  const { t } = useTranslation();
  const layout = usePaymentLayout(mode, hasAdjustment, showSupplier);
  const lines = mergeLines(chosen, grns);

  return (
    <div className="erp-stack">
      {filters}
      <div className="erp-lines__bar">
        <span className="erp-cell-sub">
          {t('supplierPayment.grnCount', { count: lines.length, chosen: chosen.length })}
          {grns.length === PAYABLE_MAX &&
            ` · ${t('supplierPayment.moreGrns', { count: PAYABLE_MAX })}`}
        </span>
        <ActionGroup
          size="small"
          actions={[
            {
              key: 'all',
              label: t('supplierPayment.payAll'),
              icon: <AppIcon name="check" />,
              hidden: mode === 'clear',
              disabled: !lines.length || stale,
              onClick: () => onChange?.(payAll(lines)),
            },
            {
              key: 'clear',
              label: t('supplierPayment.clearAmounts'),
              icon: <AppIcon name="close" />,
              hidden: !chosen.length,
              onClick: () => onChange?.([]),
            },
          ]}
        />
      </div>

      {loading && <Skeleton active />}
      {!loading && !lines.length && (
        <EmptyState
          title={t(error ? 'master.loadFailed' : 'supplierPayment.noGrns')}
          description={error || t('supplierPayment.noGrnsText')}
        />
      )}
      <LineTable
        layout={layout}
        lines={lines}
        empty={false}
        busy={stale}
        pending={pending}
        pageSize={GRN_PAGE_SIZE}
        onChange={(id, amounts) => {
          const line = lines.find((other) => other.purchaseReceiveId === id);
          if (line) onChange?.(withAmounts(chosen, line, amounts));
        }}
      />
    </div>
  );
}
