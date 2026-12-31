import dayjs from 'dayjs';
import { date, main, money, optional, text } from '../columns';
import { ANALYSIS_API, GROUP_SEPARATOR } from '../constants';
import { toBillLines } from '../statement';
import type { AnalysisReport, Dimension } from '../types';

const GROUPS: Partial<Record<Dimension, { code: string; field: string }>> = {
  day: { code: 'DAY', field: 'TransactionDate' },
  month: { code: 'MONTH', field: 'MonthName' },
  year: { code: 'YEAR', field: 'YearName' },
  branch: { code: 'OUTLET', field: 'OutletName' },
  counter: { code: 'COUNTER', field: 'CounterName' },
};
const USER_MARK = /\s*\|\s*User Name:\s*/;

export const payments: AnalysisReport = {
  key: 'payments',
  fileName: 'PaymentCollections',
  url: ANALYSIS_API.payments,
  users: ANALYSIS_API.users,
  filters: ['branchIds', 'counterIds', 'userIds', 'paymentMethodIds'],
  statement: { title: 'profit.bills', toLines: toBillLines },
  toRow: (row, { group }) => ({
    ...row,
    DimName: row.MethodOfPayment,
    MonthKey: row.MonthName && dayjs(row.MonthName).format('YYYY-MM'),
    GrpName: group && String(row[GROUPS[group]!.field]).replace(USER_MARK, GROUP_SEPARATOR),
  }),
  views: { method: 0 },
  groups: {},
  groupsOf: (_view, mode) => (mode === 'details' ? [] : (Object.keys(GROUPS) as Dimension[])),
  extra: ({ group }) => ({ groupBy: (group && GROUPS[group]?.code) ?? 'NONE' }),
  measures: [],
  amountColumns: [
    money('Amount'),
    money('WalletCommission'),
    main(money('NetAmount', 'analysis.NetCollected')),
  ],
  detailsLabel: 'analysis.onePayment',
  detailColumns: [
    text('ReceiptNo', 'analysis.InvoiceNo'),
    text('PayType', 'analysis.by.method'),
    date('TransactionDate'),
    text('CustomerPhone', 'analysis.CustomerMobile'),
    optional(text('ReturnNo')),
    text('ReceiptType'),
    text('CardNo'),
    optional(text('OTP')),
    text('CounterName'),
    text('UserName', 'analysis.by.user'),
    main(money('Amount')),
  ],
};
