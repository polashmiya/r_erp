import { Input } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LineColumn, LineLayout } from '@/kits/documents';
import { useIsPhone } from '@/shared/hooks';
import { AMOUNT_DECIMALS, TEXT_MAX } from '../constants';
import { hasSides, partnerTypeOf } from '../lines';
import type { VoucherLine, VoucherType } from '../types';
import { HeadBalance } from './HeadBalance';
import { PartnerCell } from './PartnerCell';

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
  const phone = useIsPhone();
  const sides = hasSides(type);
  const hasPartners = lines.some((line) => line.PartnerId || partnerTypeOf(line.ChartOfAccId));

  return useMemo((): LineLayout<VoucherLine> => {
    const amount = {
      isQty: true,
      isMoney: true,
      label: t('journal.amount'),
    };
    const sideColumn = (key: 'debit' | 'credit', IsDebit: boolean): LineColumn<VoucherLine> => ({
      ...amount,
      key,
      label: t(`voucher.${key}`),
      size: 'amount',
      input: (line) => ({
        value: line.IsDebit === IsDebit ? line.Amount : null,
        precision: AMOUNT_DECIMALS,
        patch: (Amount) => ({ IsDebit, Amount }),
      }),
    });
    const amountColumn: LineColumn<VoucherLine> = {
      ...amount,
      key: 'amount',
      size: sides ? 'pay' : 'amount',
      input: (line) => ({
        value: line.Amount,
        precision: AMOUNT_DECIMALS,
        patch: (Amount) => ({ Amount }),
        unit: sides
          ? {
              text: t(line.IsDebit ? 'voucher.debit' : 'voucher.credit'),
              label: t('journal.switchSide'),
              patch: { IsDebit: !line.IsDebit },
            }
          : undefined,
      }),
    };
    const partnerColumn: LineColumn<VoucherLine> = {
      key: 'partner',
      label: t('voucher.partner'),
      size: 'item',
      editor: (line, change) => (
        <PartnerCell
          line={line}
          onPick={(partner) => change({ PartnerId: partner.Value, PartnerName: partner.Label })}
        />
      ),
    };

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
      columns: [
        ...(hasPartners ? [partnerColumn] : []),
        {
          key: 'remarks',
          label: t('document.remarks'),
          size: 'item',
          editor: (line, change) => (
            <Input
              aria-label={`${t('document.remarks')}: ${line.ChartOfAccName}`}
              maxLength={TEXT_MAX}
              value={line.Remarks}
              onChange={(event) => change({ Remarks: event.target.value })}
            />
          ),
        },
        ...(sides && !phone
          ? [sideColumn('debit', true), sideColumn('credit', false)]
          : [amountColumn]),
      ],
    };
  }, [t, phone, sides, hasPartners, branchId, date]);
}
