import { Pagination, Skeleton } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { focusNextInput } from '@/kits/documents';
import { ActionGroup, AppIcon, EmptyState } from '@/shared/ui';
import { keysOf, mergeLines, payAll, withAmount } from '../calculation';
import { GRN_PAGE_SIZE, PAYABLE_MAX } from '../constants';
import type { PayableGrnDto, PaymentLine, PaymentMode } from '../types';
import { PaymentLineRow } from './PaymentLineRow';

const NO_LINES: PaymentLine[] = [];
const NO_GRNS: PayableGrnDto[] = [];

export interface PaymentLinesProps {
  value?: PaymentLine[];
  onChange?: (lines: PaymentLine[]) => void;
  grns?: PayableGrnDto[];
  loading?: boolean;
  stale?: boolean;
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
  error,
  mode,
  hasAdjustment,
  showSupplier,
  filters,
}: PaymentLinesProps) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const keys = keysOf(mode, hasAdjustment);
  const lines = mergeLines(chosen, grns);
  const lastPage = Math.max(1, Math.ceil(lines.length / GRN_PAGE_SIZE));
  const current = Math.min(page, lastPage);
  const start = (current - 1) * GRN_PAGE_SIZE;

  return (
    <div className="erp-stack">
      <div className="erp-table__filters erp-lines__filters">{filters}</div>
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
      {lines.length > 0 && (
        <div className="erp-subtable erp-lines" aria-busy={stale}>
          <table>
            <thead>
              <tr>
                <th>{t('table.sl')}</th>
                <th>{t('supplierPayment.grn')}</th>
                {showSupplier && <th>{t('document.supplier')}</th>}
                <th className="erp-lines__num">{t('supplierPayment.net')}</th>
                <th className="erp-lines__num">{t('supplierPayment.paid')}</th>
                <th className="erp-lines__num">{t('supplierPayment.due')}</th>
                {keys.map((key) => (
                  <th key={key}>{t(`supplierPayment.amount_${key}`)}</th>
                ))}
                <th className="erp-lines__num">{t('supplierPayment.left')}</th>
              </tr>
            </thead>
            <tbody onKeyDown={focusNextInput}>
              {lines.slice(start, start + GRN_PAGE_SIZE).map((line, index) => (
                <PaymentLineRow
                  key={line.purchaseReceiveId}
                  line={line}
                  serial={start + index + 1}
                  keys={keys}
                  showSupplier={showSupplier}
                  onAmount={(key, amount) => onChange?.(withAmount(chosen, line, key, amount))}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        size="small"
        align="end"
        hideOnSinglePage
        showSizeChanger={false}
        current={current}
        pageSize={GRN_PAGE_SIZE}
        total={lines.length}
        onChange={setPage}
      />
    </div>
  );
}
