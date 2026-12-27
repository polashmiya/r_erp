import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DescriptionList,
  DetailSection,
  DetailsPageLayout,
  StatusTag,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatDateTime, formatPercent, initials } from '@/shared/utils';
import { branchLabel, useWallet } from '../api';
import { WalletFile } from '../components/WalletFile';
import { WALLET_LOCATION, walletCopyPath, walletEditPath } from '../constants';
import type { WalletDto } from '../types';

export function WalletViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(WALLET_LOCATION);
  const wallet = useWallet(id);
  const yesNo = (value: boolean) => t(value ? 'common.yes' : 'common.no');

  const headerOf = (row: WalletDto): RecordHeaderProps => ({
    icon: initials(row.WalletName),
    title: row.WalletName,
    backTo: WALLET_LOCATION,
    tags: (
      <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
        {t(row.IsActive ? 'master.active' : 'master.inactive')}
      </StatusTag>
    ),
    meta: [
      { key: 'code', icon: <AppIcon name="tag" />, label: row.WalletCode },
      { key: 'type', icon: <AppIcon name="wallet" />, label: row.WalletTypeName },
    ],
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(walletEditPath(id)),
      },
      {
        key: 'copy',
        label: t('wallet.copy'),
        icon: <AppIcon name="copy" />,
        hidden: !access.create,
        onClick: () => navigate(walletCopyPath(id)),
      },
    ],
  });

  const sectionsOf = (row: WalletDto) => [
    {
      key: 'settlement',
      content: (
        <DetailSection title={t('wallet.sectionSettlement')}>
          <DescriptionList
            items={[
              {
                key: 'commission',
                label: t('wallet.commission'),
                value: formatPercent(row.CommissionPercentage),
              },
              {
                key: 'settles',
                label: t('wallet.settlesTo'),
                value: row.IsCash
                  ? t('wallet.cashDrawer')
                  : [row.BankAccountNo, row.BankName, row.BankBranchName]
                      .filter(Boolean)
                      .join(' · '),
              },
              { key: 'order', label: t('wallet.order'), value: row.DisplayOrder },
              {
                key: 'branches',
                label: t('wallet.branches'),
                value:
                  row.BranchScope === 'all'
                    ? t('wallet.scopeAll')
                    : row.Branches.map(branchLabel).join(', '),
                wide: true,
              },
            ]}
          />
        </DetailSection>
      ),
    },
    {
      key: 'rules',
      content: (
        <DetailSection title={t('wallet.sectionRules')}>
          <DescriptionList
            items={[
              {
                key: 'rounding',
                label: t('wallet.rounding'),
                value: t(`wallet.rounding.${row.RoundingType}`, { defaultValue: row.RoundingType }),
              },
              {
                key: 'reference',
                label: t('wallet.IsReferenceRequired'),
                value: yesNo(row.IsReferenceRequired),
              },
              {
                key: 'mobile',
                label: t('wallet.IsCustomerMobile'),
                value: yesNo(row.IsCustomerMobile),
              },
              {
                key: 'return',
                label: t('wallet.IsRestrictReturnOrExchange'),
                value: yesNo(row.IsRestrictReturnOrExchange),
              },
              {
                key: 'loyalty',
                label: t('wallet.IsEarnLoyaltyPoints'),
                value: yesNo(row.IsEarnLoyaltyPoints),
              },
            ]}
          />
        </DetailSection>
      ),
    },
    {
      key: 'other',
      content: (
        <DetailSection title={t('wallet.sectionOther')}>
          <DescriptionList
            items={[
              { key: 'remarks', label: t('wallet.remarks'), value: row.Remarks, wide: true },
              {
                key: 'attachment',
                label: t('wallet.attachment'),
                value: row.AttachmentName && <WalletFile walletId={id} name={row.AttachmentName} />,
                wide: true,
              },
              {
                key: 'createdAt',
                label: t('wallet.createdAt'),
                value: formatDateTime(row.CreatedAt),
              },
              { key: 'createdBy', label: t('wallet.createdBy'), value: row.CreatedByName },
              {
                key: 'updatedAt',
                label: t('master.colUpdated'),
                value: formatDateTime(row.ModifiedAt),
              },
              { key: 'updatedBy', label: t('wallet.updatedBy'), value: row.ModifiedByName },
            ]}
          />
        </DetailSection>
      ),
    },
  ];

  return (
    <DetailsPageLayout
      loading={wallet.isLoading}
      missing={!wallet.data}
      missingTitle={wallet.error?.message || t('wallet.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => navigate(WALLET_LOCATION),
        },
      ]}
      crumbs={wallet.data && [wallet.data.WalletName]}
      header={wallet.data && headerOf(wallet.data)}
      tabs={
        wallet.data && [
          { key: 'details', label: t('wallet.title'), sections: sectionsOf(wallet.data) },
        ]
      }
    />
  );
}
