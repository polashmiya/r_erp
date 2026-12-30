import { useTranslation } from 'react-i18next';
import { DocumentPrint, type PrintColumn } from '@/kits/documents';
import { useBu } from '@/shared/session';
import { formatDate, formatMoney } from '@/shared/utils';
import { ledgerOf } from '../request';
import type { BankAccountDetailDto, BankAccountTransactionDto, StatementPeriod } from '../types';

const amount = (value: number) => formatMoney(value, { symbol: false });

export function StatementPrint({
  detail,
  period: { from, to },
  onDone,
}: {
  detail: BankAccountDetailDto;
  period: StatementPeriod;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const bu = useBu();
  const account = detail.BankAccount;

  const amountColumn = (
    key: string,
    value: (row: BankAccountTransactionDto) => number,
    total: number,
  ): PrintColumn<BankAccountTransactionDto> => ({
    key,
    title: t(`bankAccount.${key}`),
    isNumber: true,
    render: (row) => amount(value(row)),
    total: amount(total),
  });

  return (
    <DocumentPrint<BankAccountTransactionDto>
      code={account.BankAccountNumber}
      title={t('bankAccount.statementTitle')}
      place={[bu.address]}
      info={[
        [t('bankAccount.name'), account.BankAccHolderName],
        [t('bankAccount.number'), account.BankAccountNumber],
        [t('bankAccount.bank'), account.BankName],
        [t('bankAccount.branch'), account.BankBranchName],
        [t('bankAccount.type'), account.BankAccountTypeName],
        [t('bankAccount.RoutingNo'), account.RoutingNo],
        [t('bankAccount.ledger'), ledgerOf(account)],
        [
          t('bankAccount.period'),
          from || to
            ? `${from ? formatDate(from) : '…'} – ${to ? formatDate(to) : '…'}`
            : t('bankAccount.allDates'),
        ],
      ]}
      columns={[
        {
          key: 'date',
          title: t('document.date'),
          render: (row) => formatDate(row.TransactionDate),
        },
        { key: 'branch', title: t('document.branch'), render: (row) => row.BranchName },
        {
          key: 'type',
          title: t('bankAccount.transactionType'),
          render: (row) => row.TransactionTypeName,
        },
        { key: 'narration', title: t('bankAccount.narration'), render: (row) => row.Narration },
        amountColumn('debit', (row) => row.Debit, detail.TotalDebit),
        amountColumn('credit', (row) => row.Credit, detail.TotalCredit),
        amountColumn('balance', (row) => row.Balance, detail.ClosingBalance),
      ]}
      lines={detail.Transactions}
      sums={[
        [t('bankAccount.opening'), amount(detail.OpeningBalance)],
        [t('bankAccount.debit'), amount(detail.TotalDebit)],
        [t('bankAccount.credit'), amount(detail.TotalCredit)],
        [t('bankAccount.closing'), amount(detail.ClosingBalance)],
      ]}
      onDone={onDone}
    />
  );
}
