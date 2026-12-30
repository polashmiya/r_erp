import type { TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { NO_ITEM_CLASSES, toFilterOptions, useItemClassFilters } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import {} from '@/modules/system-setup/category/api';
import {} from '@/modules/system-setup/department/api';
import {} from '@/modules/system-setup/minor-category/api';
import {} from '@/modules/system-setup/sub-category/api';
import { useListState } from '@/shared/hooks';
import {
  AppIcon,
  AppModal,
  InitialsTile,
  ItemImage,
  SoftTag,
  TitleCell,
  type ListFilterDef,
} from '@/shared/ui';
import { formatMoney, formatPercent, formatQuantity, type CsvColumn } from '@/shared/utils';
import { itemApi, useItemTypeOptions, useSupplierOptions } from '../api';
import { WarehouseStock } from '../components/WarehouseStock';
import {
  ITEM_CREATE,
  ITEM_EXPORT_FILE,
  ITEM_PROFILE_LOCATION,
  itemEditPath,
  itemViewPath,
  STOCK_LEVELS,
} from '../constants';
import { managerCode } from '../request';
import type { ItemFilters, ItemListDto } from '../types';

const NO_FILTERS: ItemFilters = {
  itemTypeIds: null,
  ...NO_ITEM_CLASSES,
  supplierIds: null,
  stock: null,
  stockFrom: null,
  stockTo: null,
  sortKey: null,
  sortDir: null,
};

const itemRecord: MasterRecord<ItemListDto> = {
  id: (row) => row.ItemId,
  name: (row) => row.ItemName.trim(),
  isActive: (row) => row.IsActive,
};

const viewPath = (row: ItemListDto) => itemViewPath(row.ItemId);

export function ItemProfileListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const state = useListState<ItemFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const types = useItemTypeOptions();
  const classFilters = useItemClassFilters(state.draft);
  const suppliers = useSupplierOptions();
  const [stockOpen, setStockOpen] = useState(false);
  const [stockRow, setStockRow] = useState<ItemListDto>();

  const list = {
    ...state,
    filters: {
      ...state.filters,
      sortKey: state.sort?.field ?? null,
      sortDir: state.sort?.order ?? null,
    },
  };

  const filters: ListFilterDef<ItemFilters>[] = [
    { key: 'itemTypeIds', label: t('itemProfile.type'), options: toFilterOptions(types.data) },
    ...classFilters,
    {
      key: 'supplierIds',
      label: t('itemProfile.supplier'),
      options: toFilterOptions(suppliers.data),
    },
    {
      key: 'stock',
      label: t('itemProfile.stockLevel'),
      options: STOCK_LEVELS.map((value) => ({ value, label: t(`itemProfile.stock_${value}`) })),
      clears: ['stockFrom', 'stockTo'],
    },
    ...(state.draft.stock === 'range'
      ? [
          {
            key: 'stockFrom' as const,
            toKey: 'stockTo' as const,
            type: 'numberRange' as const,
            label: t('itemProfile.stockRange'),
          },
        ]
      : []),
  ];

  const columns: TableColumnsType<ItemListDto> = [
    {
      key: 'itemName',
      title: t('itemProfile.name'),
      sorter: true,
      render: (_value, row) => {
        const code = managerCode(row);
        return (
          <TitleCell
            leading={
              <ItemImage
                src={row.ImageSource}
                className="erp-tile"
                fallback={<InitialsTile name={row.ItemName} index={row.ItemId} />}
              />
            }
            title={<span className="erp-master-name">{row.ItemName.trim()}</span>}
            subtitle={code && t('itemProfile.managedBy', { code })}
          />
        );
      },
    },
    {
      key: 'itemCode',
      title: t('itemProfile.code'),
      sorter: true,
      render: (_value, row) => <SoftTag>{row.ItemCode}</SoftTag>,
    },
    {
      key: 'barCode',
      title: t('itemProfile.barcode'),
      sorter: true,
      dataIndex: 'BarCode',
    },
    { key: 'type', title: t('itemProfile.type'), dataIndex: 'ItemTypeName' },
    { key: 'supplier', title: t('itemProfile.supplier'), dataIndex: 'SupplierName' },
    { key: 'department', title: t('itemProfile.department'), dataIndex: 'DepartmentName' },
    { key: 'category', title: t('itemProfile.category'), dataIndex: 'CategoryName' },
    { key: 'subCategory', title: t('itemProfile.subCategory'), dataIndex: 'SubCategoryName' },
    {
      key: 'minorCategory',
      title: t('itemProfile.minorCategory'),
      dataIndex: 'MinorCategoryName',
    },
    { key: 'unit', title: t('itemProfile.unit'), dataIndex: 'UomName' },
    {
      key: 'stock',
      title: t('itemProfile.stock'),
      align: 'end',
      render: (_value, row) => formatQuantity(row.CurrentStock),
    },
    {
      key: 'salesPrice',
      title: t('itemProfile.sales'),
      align: 'end',
      isAmount: true,
      sorter: true,
      render: (_value, row) => formatMoney(row.SalesPrice),
    },
    {
      key: 'lastCostPrice',
      title: t('itemProfile.lastCost'),
      align: 'end',
      sorter: true,
      render: (_value, row) => formatMoney(row.LastCostPrice),
    },
    {
      key: 'averageCostPrice',
      title: t('itemProfile.averageCost'),
      align: 'end',
      sorter: true,
      render: (_value, row) => formatMoney(row.AverageCostPrice),
    },
    {
      key: 'vat',
      title: t('itemProfile.salesVat'),
      align: 'end',
      render: (_value, row) => formatPercent(row.SalesVatPercentage),
    },
  ];

  const exportColumns: CsvColumn<ItemListDto>[] = [
    { header: t('itemProfile.name'), value: (row) => row.ItemName },
    { header: t('itemProfile.code'), value: (row) => row.ItemCode },
    { header: t('itemProfile.barcode'), value: (row) => row.BarCode },
    { header: t('itemProfile.type'), value: (row) => row.ItemTypeName },
    { header: t('itemProfile.supplier'), value: (row) => row.SupplierName },
    { header: t('itemProfile.department'), value: (row) => row.DepartmentName },
    { header: t('itemProfile.category'), value: (row) => row.CategoryName },
    { header: t('itemProfile.subCategory'), value: (row) => row.SubCategoryName },
    { header: t('itemProfile.minorCategory'), value: (row) => row.MinorCategoryName },
    { header: t('itemProfile.unit'), value: (row) => row.UomName },
    { header: t('itemProfile.stock'), value: (row) => row.CurrentStock },
    { header: t('itemProfile.sales'), value: (row) => row.SalesPrice },
    { header: t('itemProfile.lastCost'), value: (row) => row.LastCostPrice },
    { header: t('itemProfile.averageCost'), value: (row) => row.AverageCostPrice },
    { header: t('itemProfile.salesVat'), value: (row) => row.SalesVatPercentage },
  ];

  return (
    <>
      <MasterListPage<ItemListDto, ItemFilters>
        location={ITEM_PROFILE_LOCATION}
        api={itemApi}
        record={itemRecord}
        list={list}
        title={t('itemProfile.title')}
        subtitle={t('itemProfile.subtitle')}
        newLabel={t('itemProfile.new')}
        search={{
          label: t('itemProfile.searchLabel'),
          placeholder: t('itemProfile.searchPlaceholder'),
        }}
        filters={filters}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={ITEM_EXPORT_FILE}
        empty={{ title: t('itemProfile.emptyTitle'), description: t('itemProfile.emptyText') }}
        rowHref={viewPath}
        moreActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => void navigate(viewPath(row)),
          },
          {
            key: 'stock',
            label: t('itemProfile.warehouseStock'),
            icon: <AppIcon name="warehouse" />,
            onClick: () => {
              setStockRow(row);
              setStockOpen(true);
            },
          },
        ]}
        onCreate={() => void navigate(ITEM_CREATE)}
        onEdit={(row) => void navigate(itemEditPath(row.ItemId))}
      />
      <AppModal
        open={stockOpen}
        onClose={() => setStockOpen(false)}
        title={t('itemProfile.warehouseStock')}
        subtitle={stockRow && `${stockRow.ItemName.trim()} · ${stockRow.ItemCode}`}
        size="lg"
        hideFooter
      >
        {stockRow && <WarehouseStock itemId={stockRow.ItemId} />}
      </AppModal>
    </>
  );
}
