import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toFilterOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDateTime, type CsvColumn } from '@/shared/utils';
import { bankAccountApi, useBankAccountTypes } from '../api';
import {
  BANK_ACCOUNT_CREATE,
  BANK_ACCOUNT_EXPORT_FILE,
  BANK_ACCOUNT_LOCATION,
  bankAccountEditPath,
  bankAccountViewPath,
} from '../constants';
import { ledgerOf } from '../request';
import type { BankAccountDto } from '../types';

type BankAccountFilters = Record<'bankAccountTypeId', string | null>;

const NO_FILTERS: BankAccountFilters = { bankAccountTypeId: null };

const bankAccountRecord: MasterRecord<BankAccountDto> = {
  id: (row) => row.BankAccountId,
  name: (row) => row.BankAccHolderName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function BankAccountListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const list = useListState<BankAccountFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const types = useBankAccountTypes();

  const columns: TableColumnsType<BankAccountDto> = [
    {
      key: 'name',
      title: t('bankAccount.name'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.BankAccHolderName} index={row.BankAccountId} />}
          title={<span className="erp-master-name">{row.BankAccHolderName}</span>}
        />
      ),
    },
    {
      key: 'number',
      title: t('bankAccount.number'),
      render: (_value, row) => <SoftTag>{row.BankAccountNumber}</SoftTag>,
    },
    { key: 'bank', title: t('bankAccount.bank'), dataIndex: 'BankName' },
    { key: 'branch', title: t('bankAccount.branch'), dataIndex: 'BankBranchName' },
    { key: 'type', title: t('bankAccount.type'), dataIndex: 'BankAccountTypeName' },
    { key: 'routing', title: t('bankAccount.RoutingNo'), dataIndex: 'RoutingNo' },
  ];

  const exportColumns: CsvColumn<BankAccountDto>[] = [
    { header: t('bankAccount.name'), value: (row) => row.BankAccHolderName },
    { header: t('bankAccount.number'), value: (row) => row.BankAccountNumber },
    { header: t('bankAccount.bank'), value: (row) => row.BankName },
    { header: t('bankAccount.shortName'), value: (row) => row.BankShortName },
    { header: t('bankAccount.branch'), value: (row) => row.BankBranchName },
    { header: t('bankAccount.RoutingNo'), value: (row) => row.RoutingNo },
    { header: t('bankAccount.type'), value: (row) => row.BankAccountTypeName },
    { header: t('bankAccount.ledger'), value: ledgerOf },
    { header: t('bankAccount.limit'), value: (row) => row.LimitAmount },
    { header: t('bankAccount.signatory'), value: (row) => row.Signatory },
    { header: t('document.createdBy'), value: (row) => row.CreatedByName },
    { header: t('document.createdAt'), value: (row) => formatDateTime(row.CreatedAt) },
    { header: t('bankAccount.updatedBy'), value: (row) => row.ModifiedByName },
  ];

  return (
    <MasterListPage<BankAccountDto, BankAccountFilters>
      location={BANK_ACCOUNT_LOCATION}
      api={bankAccountApi}
      record={bankAccountRecord}
      list={list}
      title={t('bankAccount.title')}
      subtitle={t('bankAccount.subtitle')}
      newLabel={t('bankAccount.new')}
      search={{
        label: t('bankAccount.searchLabel'),
        placeholder: t('bankAccount.searchPlaceholder'),
      }}
      filters={[
        {
          key: 'bankAccountTypeId',
          label: t('bankAccount.type'),
          options: toFilterOptions(types.data),
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={BANK_ACCOUNT_EXPORT_FILE}
      empty={{ title: t('bankAccount.emptyTitle'), description: t('bankAccount.emptyText') }}
      rowHref={(row) => bankAccountViewPath(row.BankAccountId)}
      onCreate={() => void navigate(BANK_ACCOUNT_CREATE)}
      onEdit={(row) => void navigate(bankAccountEditPath(row.BankAccountId))}
    />
  );
}
