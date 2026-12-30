import { useTranslation } from 'react-i18next';
import { DocumentPrint } from '@/kits/documents';
import { creditOf, debitOf, moneyText, sheetOf } from './rows';
import type { VoucherDto } from './types';
import { useVoucherInfo } from './useVoucherInfo';

export function VoucherPrint({ voucher, onDone }: { voucher: VoucherDto; onDone: () => void }) {
  const { t } = useTranslation();
  const infoOf = useVoucherInfo();
  const { rows, debit, credit } = sheetOf(voucher);

  return (
    <DocumentPrint
      code={voucher.Code}
      title={t('voucher.printTitle', { type: voucher.VoucherTypeName, code: voucher.Code })}
      place={[voucher.BranchName]}
      info={infoOf(voucher)}
      columns={[
        { key: 'code', title: t('voucher.accountCode'), render: (row) => row.ChartOfAccCode },
        { key: 'account', title: t('voucher.account'), render: (row) => row.ChartOfAccName },
        { key: 'partner', title: t('voucher.partner'), render: (row) => row.PartnerName },
        { key: 'remarks', title: t('document.remarks'), render: (row) => row.Remarks },
        {
          key: 'debit',
          title: t('voucher.debit'),
          isNumber: true,
          render: (row) => moneyText(debitOf(row)),
          total: moneyText(debit),
        },
        {
          key: 'credit',
          title: t('voucher.credit'),
          isNumber: true,
          render: (row) => moneyText(creditOf(row)),
          total: moneyText(credit),
        },
      ]}
      lines={rows}
      amount={debit}
      remarks={voucher.Remarks}
      sums={[]}
      onDone={onDone}
    />
  );
}
