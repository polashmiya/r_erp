import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AttachmentsPanel } from '@/kits/attachments';
import { LEDGER, PartyLedgerModal, type LedgerTarget } from '@/kits/ledger';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DetailSection,
  DetailsPageLayout,
  SoftTag,
  StatusTag,
  type RecordHeaderProps,
} from '@/shared/ui';
import { API_DATE_FORMAT, formatMoney, formatNumber, initials } from '@/shared/utils';
import { supplierAttachments, useSupplier } from '../api';
import { BankDetails } from '../components/BankDetails';
import { DetailsCard } from '../components/DetailsCard';
import { PurchaseHistory } from '../components/PurchaseHistory';
import { SupplierStatistics } from '../components/SupplierStatistics';
import { SUPPLIER_PROFILE_LOCATION, supplierCopyPath, supplierEditPath } from '../constants';
import { detailsTab, useAuditRows } from '../details';
import { usePaymentLabel, useSupplierTypes } from '../labels';
import { withoutLegacyZero } from '../request';
import type { SupplierDto } from '../types';

export function SupplierProfileViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(SUPPLIER_PROFILE_LOCATION);
  const paymentLabel = usePaymentLabel();
  const typesOf = useSupplierTypes();
  const auditRows = useAuditRows();
  const supplier = useSupplier(id);
  const [ledger, setLedger] = useState<LedgerTarget>();
  const yesNo = (value: boolean) => t(value ? 'common.yes' : 'common.no');

  const ledgerOf = (row: SupplierDto): LedgerTarget => ({
    typeId: LEDGER.supplier,
    id,
    name: row.SupplierName,
    code: row.SupplierCode,
    group: row.GroupName,
    mobile: row.Mobile,
    address: row.Address,
    period: [dayjs().startOf('year').format(API_DATE_FORMAT), dayjs().format(API_DATE_FORMAT)],
  });

  const headerOf = (row: SupplierDto): RecordHeaderProps => ({
    icon: initials(row.SupplierName),
    title: row.SupplierName,
    backTo: SUPPLIER_PROFILE_LOCATION,
    tags: (
      <>
        <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
          {t(row.IsActive ? 'master.active' : 'master.inactive')}
        </StatusTag>
        {typesOf(row).map((type) => (
          <SoftTag key={type}>{type}</SoftTag>
        ))}
      </>
    ),
    meta: [
      { key: 'code', icon: <AppIcon name="tag" />, label: row.SupplierCode },
      { key: 'group', icon: <AppIcon name="team" />, label: row.GroupName },
      { key: 'mobile', icon: <AppIcon name="phone" />, label: row.Mobile },
      { key: 'payment', icon: <AppIcon name="wallet" />, label: paymentLabel(row.PaymentTypeName) },
    ].filter((item) => item.label),
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(supplierEditPath(id)),
      },
      {
        key: 'copy',
        label: t('supplierProfile.copy'),
        icon: <AppIcon name="copy" />,
        hidden: !access.create,
        onClick: () => navigate(supplierCopyPath(id)),
      },
      {
        key: 'ledger',
        label: t('supplierProfile.ledger'),
        icon: <AppIcon name="book" />,
        onClick: () => setLedger(ledgerOf(row)),
      },
    ],
  });

  const tabsOf = (row: SupplierDto) => [
    detailsTab(
      t('party.overview'),
      <DetailsCard
        title={t('party.overview')}
        rows={[
          [t('supplierProfile.businessName'), row.BusinessName],
          [t('party.contactPerson'), row.ContactPerson],
          [t('supplierProfile.alternateMobile'), withoutLegacyZero(row.AlternateMobile)],
          [t('party.email'), row.Email],
          [t('supplierProfile.city'), row.City],
          [t('supplierProfile.activeItems'), formatNumber(row.ItemCount)],
          [t('supplierProfile.address'), row.Address, 'wide'],
          [t('supplierProfile.notes'), row.Notes, 'wide'],
          ...auditRows(row),
        ]}
      />,
    ),
    detailsTab(
      t('supplierProfile.sectionPurchases'),
      <SupplierStatistics supplierId={id} />,
      <DetailSection title={t('supplierProfile.sectionPurchases')}>
        <PurchaseHistory supplierId={id} />
      </DetailSection>,
    ),
    detailsTab(
      t('supplierProfile.sectionPayment'),
      <DetailsCard
        title={t('supplierProfile.sectionPayment')}
        rows={[
          [t('supplierProfile.paymentType'), paymentLabel(row.PaymentTypeName)],
          [t('supplierProfile.creditDays'), row.PaymentDays > 0 ? row.PaymentDays : ''],
          [t('party.creditLimit'), formatMoney(row.CreditLimit)],
          [t('supplierProfile.balance'), formatMoney(row.SupplierBalance)],
          [t('supplierProfile.advanceBalance'), formatMoney(row.AdvanceBalance)],
        ]}
      />,
    ),
    detailsTab(t('party.bank'), <BankDetails record={row} masked />),
    detailsTab(
      t('party.sectionTax'),
      <DetailsCard
        title={t('party.sectionTax')}
        rows={[
          [t('supplierProfile.isVatRegistered'), yesNo(row.IsVatRegistered)],
          [t('supplierProfile.isForeign'), yesNo(row.IsForeign)],
          [t('supplierProfile.isAnonymous'), yesNo(row.IsAnonymous)],
          [t('party.tin'), row.TinNumber, 'code'],
          [t('party.bin'), row.BinNumber, 'code'],
        ]}
      />,
    ),
    detailsTab(
      t('attachments.title'),
      <DetailSection title={t('attachments.title')}>
        <AttachmentsPanel api={supplierAttachments} ownerId={id} />
      </DetailSection>,
    ),
  ];

  return (
    <>
      <DetailsPageLayout
        loading={supplier.isLoading}
        missing={!supplier.data}
        missingTitle={supplier.error?.message || t('supplierProfile.notFound')}
        missingActions={[
          {
            key: 'back',
            label: t('common.backToList'),
            onClick: () => navigate(SUPPLIER_PROFILE_LOCATION),
          },
        ]}
        crumbs={supplier.data && [supplier.data.SupplierName]}
        header={supplier.data && headerOf(supplier.data)}
        tabs={supplier.data && tabsOf(supplier.data)}
      />
      <PartyLedgerModal target={ledger} onClose={() => setLedger(undefined)} />
    </>
  );
}
