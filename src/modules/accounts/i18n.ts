import { mergeResources } from '@/shared/i18n';
import { bankAccountResources } from './bank-account/i18n';
import { chartOfAccountsResources } from './chart-of-accounts/i18n';
import { financialStatementsResources } from './financial-statements/i18n';
import { journalEntryResources } from './journal-entry/i18n';
import { supplierPaymentResources } from './supplier-payment/i18n';

export const accountsResources = mergeResources(
  supplierPaymentResources,
  chartOfAccountsResources,
  bankAccountResources,
  journalEntryResources,
  financialStatementsResources,
);
