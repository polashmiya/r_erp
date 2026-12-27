import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { AttachmentsPanel } from '@/kits/attachments';
import { DetailsCard } from '@/modules/system-setup/supplier-profile/components/DetailsCard';
import { detailsTab, useAuditRows } from '@/modules/system-setup/supplier-profile/details';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  DetailSection,
  DetailsPageLayout,
  SoftTag,
  StatusTag,
  type RecordHeaderProps,
} from '@/shared/ui';
import { formatMoney, formatNumber, formatPercent, initials } from '@/shared/utils';
import { itemAttachments, useItem } from '../api';
import { ItemImage } from '../components/ItemImage';
import { ManagedNotice } from '../components/ManagedNotice';
import { WarehouseStock } from '../components/WarehouseStock';
import { ITEM_PROFILE_LOCATION, itemCopyPath, itemEditPath } from '../constants';
import { formatQuantity } from '../format';
import { managerCode } from '../request';
import type { ItemDto } from '../types';

export function ItemProfileViewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const access = usePermission(ITEM_PROFILE_LOCATION);
  const auditRows = useAuditRows();
  const item = useItem(id);
  const yesNo = (value: boolean) => t(value ? 'common.yes' : 'common.no');

  const headerOf = (row: ItemDto): RecordHeaderProps => ({
    icon: <ItemImage src={row.ImageSource} fallback={initials(row.ItemName)} />,
    title: row.ItemName,
    backTo: ITEM_PROFILE_LOCATION,
    tags: (
      <>
        <StatusTag tone={row.IsActive ? 'success' : 'neutral'} dot>
          {t(row.IsActive ? 'master.active' : 'master.inactive')}
        </StatusTag>
        <SoftTag>{row.ItemTypeName}</SoftTag>
      </>
    ),
    meta: [
      { key: 'code', icon: <AppIcon name="tag" />, label: row.ItemCode },
      { key: 'category', icon: <AppIcon name="appstore" />, label: row.CategoryName },
      { key: 'supplier', icon: <AppIcon name="truck" />, label: row.SupplierName },
      { key: 'price', icon: <AppIcon name="wallet" />, label: formatMoney(row.SalesPrice) },
    ].filter((entry) => entry.label),
    actions: [
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        variant: 'primary',
        hidden: !access.edit,
        onClick: () => navigate(itemEditPath(id)),
      },
      {
        key: 'copy',
        label: t('itemProfile.copy'),
        icon: <AppIcon name="copy" />,
        hidden: !access.create,
        onClick: () => navigate(itemCopyPath(id)),
      },
    ],
  });

  const tabsOf = (row: ItemDto) => [
    detailsTab(
      t('party.overview'),
      ...(managerCode(row) ? [<ManagedNotice key="managed" row={row} />] : []),
      <DetailsCard
        title={t('party.overview')}
        rows={[
          [t('itemProfile.barcode'), row.BarCode, 'code'],
          [t('itemProfile.type'), row.ItemTypeName],
          [t('itemProfile.supplier'), row.SupplierName],
          [
            t('itemProfile.classification'),
            [row.DepartmentName, row.CategoryName, row.SubCategoryName, row.MinorCategoryName]
              .filter(Boolean)
              .join(' › '),
            'wide',
          ],
          [t('itemProfile.isChild'), yesNo(row.IsChildItem)],
          [
            t('itemProfile.masterItem'),
            [row.MasterItemName, row.MasterItemCode].filter(Boolean).join(' · '),
          ],
          [t('itemProfile.childItems'), formatNumber(row.ChildItemCount)],
          [t('itemProfile.notes'), row.Notes, 'wide'],
          ...auditRows(row),
        ]}
      />,
    ),
    detailsTab(
      t('itemProfile.sectionPrice'),
      <DetailsCard
        title={t('itemProfile.sectionPrice')}
        rows={[
          [t('itemProfile.cost'), formatMoney(row.CostPrice)],
          [t('itemProfile.sales'), formatMoney(row.SalesPrice)],
          [t('itemProfile.averageCost'), formatMoney(row.AverageCostPrice)],
          [t('itemProfile.profit'), formatMoney(row.ProfitPerUnit)],
          [t('itemProfile.grossProfit'), formatPercent(row.GrossProfitPercent)],
          [t('itemProfile.markup'), formatPercent(row.MarkupPercent)],
        ]}
      />,
      <DetailsCard
        title={t('itemProfile.sectionVat')}
        rows={[
          [t('itemProfile.purchaseSupplyType'), row.PurchaseSupplyTypeName],
          [t('itemProfile.purchaseVat'), row.PurchaseVatName],
          [t('itemProfile.salesSupplyType'), row.SalesSupplyTypeName],
          [t('itemProfile.salesVat'), row.SalesVatName],
          [t('itemProfile.sd'), formatPercent(row.SdPercentage)],
          [t('itemProfile.vatInclusive'), yesNo(row.IsVatInclusive)],
          [t('itemProfile.vatRebatable'), yesNo(row.IsVatRebatable)],
        ]}
      />,
    ),
    detailsTab(
      t('itemProfile.sectionSales'),
      <DetailsCard
        title={t('itemProfile.sectionSales')}
        rows={[
          [t('itemProfile.unit'), row.UomName],
          [
            t('itemProfile.conversion'),
            row.AltUomName &&
              t('itemProfile.conversionText', {
                altUnit: row.AltUomName,
                quantity: formatQuantity(row.AltUomConversionQty ?? 0),
                unit: row.UomName,
              }),
          ],
          [t('itemProfile.allowDecimal'), yesNo(!row.IsNoDecimalQty)],
          [
            t('itemProfile.salesSetup'),
            t(`itemProfile.setup_${row.SalesSetup}`, { defaultValue: row.SalesSetup }),
          ],
          [t('itemProfile.canSell'), yesNo(row.IsSaleAble)],
          [t('itemProfile.canBuy'), yesNo(row.IsPurchase)],
        ]}
      />,
    ),
    detailsTab(
      t('itemProfile.warehouseStock'),
      <DetailSection
        title={t('itemProfile.warehouseStock')}
        description={`${t('itemProfile.stock')}: ${formatQuantity(row.CurrentStock)} ${row.UomName}`}
      >
        <WarehouseStock itemId={id} />
      </DetailSection>,
    ),
    detailsTab(
      t('attachments.title'),
      <DetailSection title={t('attachments.title')}>
        <AttachmentsPanel api={itemAttachments} ownerId={id} />
      </DetailSection>,
    ),
  ];

  return (
    <DetailsPageLayout
      loading={item.isLoading}
      missing={!item.data}
      missingTitle={item.error?.message || t('itemProfile.notFound')}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => navigate(ITEM_PROFILE_LOCATION),
        },
      ]}
      crumbs={item.data && [item.data.ItemName]}
      header={item.data && headerOf(item.data)}
      tabs={item.data && tabsOf(item.data)}
    />
  );
}
