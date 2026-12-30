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
import { usePermission } from '@/shared/session';
import { AppIcon, InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatPercent, type CsvColumn } from '@/shared/utils';
import { useWalletBranches, useWalletCreators, useWalletTypes, walletApi } from '../api';
import {
  WALLET_CREATE,
  WALLET_EXPORT_FILE,
  WALLET_LOCATION,
  walletCopyPath,
  walletEditPath,
  walletViewPath,
} from '../constants';
import type { WalletListDto } from '../types';

type WalletFilters = Record<'walletTypeId' | 'branchIds' | 'createdById', string | null>;

const NO_FILTERS: WalletFilters = { walletTypeId: null, branchIds: null, createdById: null };

const walletRecord: MasterRecord<WalletListDto> = {
  id: (row) => row.WalletId,
  name: (row) => row.WalletName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function WalletListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(WALLET_LOCATION);
  const list = useListState<WalletFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const types = useWalletTypes();
  const branches = useWalletBranches();
  const creators = useWalletCreators();

  const settlement = (row: WalletListDto) =>
    row.IsCash
      ? t('wallet.cashDrawer')
      : [row.BankAccountNo, row.BankName].filter(Boolean).join(' · ');
  const branchText = (row: WalletListDto) =>
    row.BranchScope === 'all' ? t('wallet.scopeAll') : row.BranchSummary;
  const roundingText = (row: WalletListDto) =>
    t(`wallet.rounding.${row.RoundingType}`, { defaultValue: row.RoundingType });

  const columns: TableColumnsType<WalletListDto> = [
    {
      key: 'name',
      title: t('wallet.name'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.WalletName} index={row.WalletId} />}
          title={<span className="erp-master-name">{row.WalletName}</span>}
        />
      ),
    },
    {
      key: 'code',
      title: t('wallet.code'),
      render: (_value, row) => <SoftTag>{row.WalletCode}</SoftTag>,
    },
    { key: 'type', title: t('wallet.type'), dataIndex: 'WalletTypeName' },
    {
      key: 'commission',
      title: t('wallet.commission'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatPercent(row.CommissionPercentage),
    },
    {
      key: 'settlement',
      title: t('wallet.settlesTo'),
      render: (_value, row) => settlement(row),
    },
    { key: 'branch', title: t('wallet.branches'), render: (_value, row) => branchText(row) },
    { key: 'rounding', title: t('wallet.rounding'), render: (_value, row) => roundingText(row) },
    { key: 'order', title: t('wallet.order'), dataIndex: 'DisplayOrder', align: 'end' },
    { key: 'createdBy', title: t('wallet.createdBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<WalletListDto>[] = [
    { header: t('wallet.name'), value: (row) => row.WalletName },
    { header: t('wallet.code'), value: (row) => row.WalletCode },
    { header: t('wallet.type'), value: (row) => row.WalletTypeName },
    { header: t('wallet.commission'), value: (row) => row.CommissionPercentage },
    { header: t('wallet.settlesTo'), value: settlement },
    { header: t('wallet.branches'), value: branchText },
    { header: t('wallet.rounding'), value: roundingText },
    { header: t('wallet.order'), value: (row) => row.DisplayOrder },
    { header: t('wallet.createdBy'), value: (row) => row.CreatedByName },
    { header: t('wallet.createdAt'), value: (row) => formatDate(row.CreatedAt) },
  ];

  return (
    <MasterListPage<WalletListDto, WalletFilters>
      location={WALLET_LOCATION}
      api={walletApi}
      record={walletRecord}
      list={list}
      title={t('wallet.title')}
      subtitle={t('wallet.subtitle')}
      newLabel={t('wallet.new')}
      search={{ label: t('wallet.searchLabel'), placeholder: t('wallet.searchPlaceholder') }}
      filters={[
        { key: 'walletTypeId', label: t('wallet.type'), options: toFilterOptions(types.data) },
        { key: 'branchIds', label: t('wallet.branch'), options: toFilterOptions(branches.data) },
        {
          key: 'createdById',
          label: t('wallet.createdBy'),
          options: toFilterOptions(creators.data),
        },
      ]}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={WALLET_EXPORT_FILE}
      empty={{ title: t('wallet.emptyTitle'), description: t('wallet.emptyText') }}
      rowHref={(row) => walletViewPath(row.WalletId)}
      moreActions={(row) => [
        {
          key: 'copy',
          label: t('wallet.copy'),
          icon: <AppIcon name="copy" />,
          hidden: !access.create,
          onClick: () => void navigate(walletCopyPath(row.WalletId)),
        },
      ]}
      onCreate={() => void navigate(WALLET_CREATE)}
      onEdit={(row) => void navigate(walletEditPath(row.WalletId))}
    />
  );
}
