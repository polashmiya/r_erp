import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AttachmentsPanel } from '@/kits/attachments';
import { BankDetails } from '@/modules/system-setup/supplier-profile/components/BankDetails';
import { DetailsCard } from '@/modules/system-setup/supplier-profile/components/DetailsCard';
import { detailsTab, useAuditRows } from '@/modules/system-setup/supplier-profile/details';
import { withoutLegacyZero } from '@/modules/system-setup/supplier-profile/request';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DetailSection,
  DetailsPageLayout,
  SoftTag,
  StatusTag,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatDate, formatMoney, formatNumber, initials } from '@/shared/utils';
import { customerAttachments, useCustomer } from '../api';
import { CustomerStatistics } from '../components/CustomerStatistics';
import { CUSTOMER_PROFILE_LOCATION, customerEditPath } from '../constants';
import { useOptionLabel } from '../labels';
import type { CustomerDto } from '../types';

export function CustomerProfileViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(CUSTOMER_PROFILE_LOCATION);
  const optionLabel = useOptionLabel();
  const auditRows = useAuditRows();
  const customer = useCustomer(id);
  const yesNo = (value: boolean) => t(value ? 'common.yes' : 'common.no');

  const headerOf = (row: CustomerDto): RecordHeaderProps => ({
    icon: initials(row.CustomerName),
    title: row.CustomerName,
    backTo: CUSTOMER_PROFILE_LOCATION,
    tags: (
      <>
        <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
          {t(row.IsActive ? 'master.active' : 'master.inactive')}
        </StatusTag>
        <SoftTag>
          {t(`customerProfile.type_${row.CustomerType}`, { defaultValue: row.CustomerType })}
        </SoftTag>
        {row.IsCreatedFromPos && <SoftTag>{t('customerProfile.madeInPos')}</SoftTag>}
      </>
    ),
    meta: [
      { key: 'code', icon: <AppIcon name="tag" />, label: row.CustomerCode },
      { key: 'mobile', icon: <AppIcon name="phone" />, label: row.Mobile },
      { key: 'group', icon: <AppIcon name="team" />, label: row.GroupName },
      { key: 'office', icon: <AppIcon name="shop" />, label: row.OfficeName },
    ].filter((item) => item.label),
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(customerEditPath(id)),
      },
    ],
  });

  const tabsOf = (row: CustomerDto) => [
    detailsTab(
      t('party.overview'),
      <CustomerStatistics customerId={id} />,
      <DetailsCard
        title={t('party.overview')}
        rows={[
          [t('customerProfile.billingName'), row.BillingName],
          [t('party.contactPerson'), row.ContactPerson],
          [t('customerProfile.contactNo'), row.ContactNo],
          [t('party.email'), row.Email],
          [t('customerProfile.billingAddress'), row.BillingAddress, 'wide'],
          [t('customerProfile.remarks'), row.Remarks, 'wide'],
          ...auditRows(row),
        ]}
      />,
    ),
    detailsTab(
      t('customerProfile.sectionTerms'),
      <DetailsCard
        title={t('customerProfile.sectionTerms')}
        rows={[
          [t('party.creditLimit'), formatMoney(row.CreditLimit)],
          [t('customerProfile.creditDays'), row.CreditDays > 0 ? row.CreditDays : ''],
          [t('customerProfile.balance'), formatMoney(row.CustomerBalance)],
          [t('customerProfile.advanceBalance'), formatMoney(row.AdvanceBalance)],
          [t('customerProfile.pointOffer'), row.PointOfferName],
          [t('customerProfile.pointExpiry'), formatNumber(row.PointExpiryDays)],
          [t('customerProfile.colPoints'), formatNumber(row.BonusPoint, 2)],
          [t('customerProfile.colRedeemed'), formatDate(row.LastPointRedeemDate)],
        ]}
      />,
    ),
    detailsTab(
      t('customerProfile.sectionPersonal'),
      <DetailsCard
        title={t('customerProfile.sectionPersonal')}
        rows={[
          [t('customerProfile.gender'), optionLabel(row.Gender)],
          [t('customerProfile.birthday'), formatDate(row.BirthdayDate)],
          [t('customerProfile.maritalStatus'), optionLabel(row.MaritalStatus)],
          [t('customerProfile.marriageDate'), formatDate(row.MarriageDate)],
          [t('customerProfile.nid'), row.Nid, 'code'],
        ]}
      />,
    ),
    detailsTab(t('party.bank'), <BankDetails record={row} />),
    detailsTab(
      t('party.sectionTax'),
      <DetailsCard
        title={t('party.sectionTax')}
        rows={[
          [t('customerProfile.isForeign'), yesNo(row.IsForeign)],
          [t('customerProfile.isAnonymous'), yesNo(row.IsAnonymous)],
          [t('customerProfile.noVat'), yesNo(row.IsVatNotApplicable)],
          [t('customerProfile.tradeLicense'), row.TradeLicenseNumber, 'code'],
          [t('party.tin'), row.TinNumber, 'code'],
          [t('party.bin'), withoutLegacyZero(row.BinNumber), 'code'],
        ]}
      />,
    ),
    detailsTab(
      t('attachments.title'),
      <DetailSection title={t('attachments.title')}>
        <AttachmentsPanel api={customerAttachments} ownerId={id} />
      </DetailSection>,
    ),
  ];

  return (
    <DetailsPageLayout
      loading={customer.isLoading}
      missing={!customer.data}
      missingTitle={customer.error?.message || t('customerProfile.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => navigate(CUSTOMER_PROFILE_LOCATION),
        },
      ]}
      crumbs={customer.data && [customer.data.CustomerName]}
      header={customer.data && headerOf(customer.data)}
      tabs={customer.data && tabsOf(customer.data)}
    />
  );
}
