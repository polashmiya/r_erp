import { useTranslation } from 'react-i18next';
import type { PrintField } from '@/kits/documents';
import { formatDate, formatDateTime } from '@/shared/utils';
import type { VoucherDto } from './types';

export function useVoucherInfo() {
  const { t } = useTranslation();
  const known = (value: unknown, fields: PrintField[]) => (value ? fields : []);

  return (voucher: VoucherDto): PrintField[] => [
    [t('document.date'), formatDate(voucher.TransactionDate)],
    [t('document.branch'), voucher.BranchName],
    [t('document.createdBy'), voucher.CreatedByName],
    [t('document.createdAt'), formatDateTime(voucher.CreatedAt)],
    ...known(voucher.ApproveByName, [
      [t('document.approvedBy'), voucher.ApproveByName],
      [t('document.approvedAt'), formatDateTime(voucher.ApproveDate)],
    ]),
    ...known(voucher.InstrumentType, [[t('voucher.instrumentType'), voucher.InstrumentType]]),
    ...known(voucher.InstrumentNo, [
      [t('voucher.instrumentNo'), voucher.InstrumentNo],
      [t('voucher.instrumentDate'), formatDate(voucher.InstrumentDate)],
    ]),
    [t('voucher.narration'), voucher.ManualNarration || voucher.Narration?.trim()],
  ];
}
