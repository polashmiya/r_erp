import { Input } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LineColumn, LineLayout } from '@/kits/documents';
import { usePhoneForm } from '@/shared/ui';
import { AMOUNT_DECIMALS, TEXT_MAX } from '../constants';
import { hasSides, partnerTypeOf } from '../lines';
import type { VoucherLine, VoucherType } from '../types';
import { HeadBalance } from './HeadBalance';
import { PartnerCell } from './PartnerCell';

const isPartner = (line: VoucherLine) => !!line.PartnerId || !!partnerTypeOf(line.ChartOfAccId);

export function useVoucherLayout({
  type,
  lines,
  branchId,
  date,
}: {
  type: VoucherType;
  lines: VoucherLine[];
  branchId?: number;
  date?: string;
}) {
  const { t } = useTranslation();
  const phoneForm = usePhoneForm();
  const sides = hasSides(type);
  const hasPartners = phoneForm || lines.some(isPartner);

  return useMemo((): LineLayout<VoucherLine> => {
    const amount = { size: 'amount', isQty: true, isMoney: true } as const;
    const sideColumn = (key: 'debit' | 'credit', IsDebit: boolean): LineColumn<VoucherLine> => ({
      ...amount,
      key,
      label: t(`voucher.${key}`),
      input: (line) => ({
        value: line.IsDebit === IsDebit ? line.Amount : null,
        precision: AMOUNT_DECIMALS,
        patch: (Amount) => ({ IsDebit, Amount }),
      }),
    });
    const amountColumn: LineColumn<VoucherLine> = {
      ...amount,
      key: 'amount',
      label: t('journal.amount'),
      input: (line) => ({
        value: line.Amount,
        precision: AMOUNT_DECIMALS,
        patch: (Amount) => ({ Amount }),
      }),
    };
    const partnerColumn: LineColumn<VoucherLine> = {
      key: 'partner',
      label: t('voucher.partner'),
      size: 'item',
      isFor: isPartner,
      brief: (line) => line.PartnerName ?? '—',
      editor: (line, change) => (
        <PartnerCell
          line={line}
          onPick={(partner) => change({ PartnerId: partner.Value, PartnerName: partner.Label })}
        />
      ),
    };

    const texts: LineColumn<VoucherLine>[] = [
      ...(hasPartners ? [partnerColumn] : []),
      {
        key: 'remarks',
        label: t('document.remarks'),
        size: 'item',
        brief: (line) => line.Remarks || '—',
        editor: (line, change) => (
          <Input
            aria-label={`${t('document.remarks')}: ${line.ChartOfAccName}`}
            maxLength={TEXT_MAX}
            value={line.Remarks}
            onChange={(event) => change({ Remarks: event.target.value })}
          />
        ),
      },
    ];
    const amounts = sides
      ? [sideColumn('debit', true), sideColumn('credit', false)]
      : [amountColumn];

    return {
      itemLabel: t('voucher.account'),
      idOf: (line) => line.key,
      nameOf: (line) => line.ChartOfAccName,
      detailOf: (line) => (
        <>
          {line.ChartOfAccCode}{' '}
          <HeadBalance
            chartofAccId={line.ChartOfAccId}
            branchId={branchId}
            transactionDate={date}
          />
        </>
      ),
      cardOf: (line) => line.PartnerName,
      columns: phoneForm ? [...amounts, ...texts] : [...texts, ...amounts],
    };
  }, [t, phoneForm, sides, hasPartners, branchId, date]);
}
