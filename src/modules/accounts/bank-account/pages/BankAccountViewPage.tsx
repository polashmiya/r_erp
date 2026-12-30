import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { MASTER_PAGE_SIZE } from '@/kits/master-data';
import { useStagedFilters } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  StatusTag,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatMoney, initials } from '@/shared/utils';
import { useStatement } from '../api';
import { Statement } from '../components/Statement';
import { StatementPrint } from '../components/StatementPrint';
import { BANK_ACCOUNT_LOCATION, bankAccountEditPath, OVERDRAFT_TYPE } from '../constants';
import { ledgerOf } from '../request';
import type { BankAccountDto, StatementPeriod } from '../types';

const ALL_DATES: StatementPeriod = { from: null, to: null };

export function BankAccountViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(BANK_ACCOUNT_LOCATION);
  const [paging, setPaging] = useState({ page: 1, pageSize: MASTER_PAGE_SIZE });
  const { state, applied } = useStagedFilters(ALL_DATES, undefined, () =>
    setPaging((current) => ({ ...current, page: 1 })),
  );
  const period = applied.filters;
  const [printing, setPrinting] = useState(false);
  const statement = useStatement(id, period);
  const account = statement.data?.BankAccount;

  const headerOf = (row: BankAccountDto): RecordHeaderProps => ({
    icon: initials(row.BankAccHolderName),
    title: row.BankAccHolderName,
    backTo: BANK_ACCOUNT_LOCATION,
    tags: (
      <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
        {t(row.IsActive ? 'master.active' : 'master.inactive')}
      </StatusTag>
    ),
    meta: [
      { key: 'number', icon: <AppIcon name="tag" />, label: row.BankAccountNumber },
      { key: 'type', icon: <AppIcon name="wallet" />, label: row.BankAccountTypeName },
    ],
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(bankAccountEditPath(id)),
      },
      {
        key: 'print',
        label: t('document.print'),
        icon: <AppIcon name="print" />,
        disabled: statement.isPlaceholderData,
        onClick: () => setPrinting(true),
      },
    ],
  });

  const detailsOf = (row: BankAccountDto) => (
    <DetailSection title={t('bankAccount.sectionAccount')}>
      <DescriptionList
        items={[
          { key: 'bank', label: t('bankAccount.bank'), value: row.BankName },
          { key: 'short', label: t('bankAccount.shortName'), value: row.BankShortName },
          { key: 'branch', label: t('bankAccount.branch'), value: row.BankBranchName },
          { key: 'routing', label: t('bankAccount.RoutingNo'), value: row.RoutingNo },
          { key: 'ledger', label: t('bankAccount.ledger'), value: ledgerOf(row) },
          { key: 'signatory', label: t('bankAccount.signatory'), value: row.Signatory },
          ...(row.BankAccountTypeId === OVERDRAFT_TYPE
            ? [{ key: 'limit', label: t('bankAccount.limit'), value: formatMoney(row.LimitAmount) }]
            : []),
        ]}
      />
    </DetailSection>
  );

  return (
    <>
      <DetailsPageLayout
        loading={statement.isLoading}
        missing={!account}
        missingTitle={statement.error?.message || t('bankAccount.notFound')}
        missingActions={[
          {
            key: 'back',
            label: t('common.backToList'),
            onClick: () => navigate(BANK_ACCOUNT_LOCATION),
          },
        ]}
        crumbs={account && [account.BankAccHolderName]}
        header={account && headerOf(account)}
        tabs={
          account && [
            {
              key: 'account',
              label: t('bankAccount.title'),
              sections: [{ key: 'details', content: detailsOf(account) }],
            },
          ]
        }
      >
        {statement.data && (
          <section className="erp-card erp-form-block">
            <Statement
              detail={statement.data}
              loading={statement.isFetching}
              state={state}
              paging={paging}
              onPagingChange={setPaging}
            />
          </section>
        )}
      </DetailsPageLayout>
      {printing && statement.data && (
        <StatementPrint detail={statement.data} period={period} onDone={() => setPrinting(false)} />
      )}
    </>
  );
}
