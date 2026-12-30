import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { LEDGER, type LedgerType } from '@/kits/ledger';
import { unitParams, unitQueryKey } from '@/kits/master-data';
import { ApiError, get } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { useOptionSearch, withCode } from '../journal-entry/api';
import { JOURNAL_API } from '../journal-entry/constants';
import { NO_DATA, PARTNER_ACCOUNT_CATEGORIES, STATEMENT_API } from './constants';
import { hasPartnerGroup, toStatementRequest } from './request';
import type { LedgerAccountDto, PartnerGroupDto, ReportType, StatementFilters } from './types';

const KEY = 'statements';

export const fetchStatement =
  (report: ReportType) =>
  async (bu: BusinessUnit, filters: StatementFilters, signal: AbortSignal): Promise<unknown> => {
    const { url, params } = toStatementRequest(report, filters);
    try {
      return await get(url, { ...unitParams(bu), ...params }, { signal });
    } catch (error) {
      if (error instanceof ApiError && NO_DATA.test(error.message)) return [];
      throw error;
    }
  };

export function useLedgerAccounts(onlyPartners: boolean) {
  const bu = useBu();
  return useQuery<LedgerAccountDto[], ApiError, LookupItem[]>({
    queryKey: unitQueryKey(bu, KEY, 'accounts'),
    queryFn: ({ signal }) =>
      get<LedgerAccountDto[]>(STATEMENT_API.accounts, unitParams(bu), { signal }),
    select: (accounts) =>
      toItems(
        accounts.filter(
          (row) => !onlyPartners || PARTNER_ACCOUNT_CATEGORIES.includes(row.CategoryId),
        ),
        (row) => row.Value,
        withCode,
      ),
  });
}

export const usePartnerSearch = (partnerTypeCode: 'Customer' | 'Supplier') =>
  useOptionSearch(JOURNAL_API.partners, { partnerTypeCode });

export function usePartnerGroups(ledgerType: LedgerType) {
  const bu = useBu();
  const isMixed = ledgerType === LEDGER.partnersOfAccount;
  const types = isMixed ? [LEDGER.customer, LEDGER.supplier] : [ledgerType];
  return useQuery<LookupItem[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'partner-groups', types),
    queryFn: async ({ signal }) => {
      const lists = await Promise.all(
        types.map((partnerTypeId) =>
          get<PartnerGroupDto[]>(
            STATEMENT_API.partnerGroups,
            { ...unitParams(bu), partnerTypeId },
            { signal },
          ),
        ),
      );
      return toItems(
        lists.flat(),
        (row) => row.PartnerGroupId,
        (row) =>
          isMixed ? `${row.PartnerGroupName} (${row.PartnerTypeName})` : row.PartnerGroupName,
      );
    },
    enabled: hasPartnerGroup(ledgerType),
  });
}
