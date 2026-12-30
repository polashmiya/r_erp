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
import { useDisclosure, useListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  InitialsTile,
  ItemImage,
  SoftTag,
  TitleCell,
  type ListFilterDef,
} from '@/shared/ui';
import { formatDate, type CsvColumn } from '@/shared/utils';
import {
  designApi,
  useDesignCategories,
  useDesignMetals,
  useDesignMinorCategories,
  useDesignSubCategories,
} from '../api';
import { amountTexts, gramsText, isStone, isWeighed } from '../amounts';
import { DesignModal } from '../components/DesignModal';
import { ImportModal } from '../components/ImportModal';
import {
  CATALOG_DESIGN_LOCATION,
  DESIGN_CREATE,
  DESIGN_EXPORT_FILE,
  designCopyPath,
  designEditPath,
} from '../constants';
import { metalNames } from '../request';
import type { DesignDto, DesignFilters } from '../types';

const NO_FILTERS: DesignFilters = {
  itemCategoryId: null,
  itemSubCategoryId: null,
  itemMinorCategoryId: null,
  metalId: null,
};

const DEPENDENT_FILTERS: Partial<Record<keyof DesignFilters, (keyof DesignFilters)[]>> = {
  itemCategoryId: ['itemSubCategoryId', 'itemMinorCategoryId'],
  itemSubCategoryId: ['itemMinorCategoryId'],
};

const designRecord: MasterRecord<DesignDto> = {
  id: (row) => row.DesignId,
  name: (row) => `${row.DesignCode} · ${row.DesignName}`,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

const editPath = (row: DesignDto) => designEditPath(row.DesignId);
const idOf = (value: string | null) => Number(value) || undefined;

export function DesignListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(CATALOG_DESIGN_LOCATION);
  const state = useListState<DesignFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const { itemCategoryId, itemSubCategoryId } = state.filters;
  const categories = useDesignCategories();
  const subCategories = useDesignSubCategories(idOf(itemCategoryId));
  const minorCategories = useDesignMinorCategories(idOf(itemSubCategoryId));
  const metals = useDesignMetals();
  const details = useDisclosure<DesignDto>();
  const importing = useDisclosure();

  const list = {
    ...state,
    setFilter: <K extends keyof DesignFilters>(key: K, value: DesignFilters[K]) => {
      state.setFilter(key, value);
      DEPENDENT_FILTERS[key]?.forEach((name) => state.setFilter(name, null));
    },
  };

  const filters: ListFilterDef<DesignFilters>[] = [
    {
      key: 'itemCategoryId',
      label: t('catalogDesign.category'),
      options: toFilterOptions(categories.data),
    },
    ...(itemCategoryId
      ? [
          {
            key: 'itemSubCategoryId' as const,
            label: t('catalogDesign.subCategory'),
            options: toFilterOptions(subCategories.data),
          },
        ]
      : []),
    ...(itemSubCategoryId
      ? [
          {
            key: 'itemMinorCategoryId' as const,
            label: t('catalogDesign.minorCategory'),
            options: toFilterOptions(minorCategories.data),
          },
        ]
      : []),
    {
      key: 'metalId',
      label: t('catalogDesign.metal'),
      options: metals.data?.map((metal) => ({
        value: String(metal.MetalId),
        label: metal.MetalName,
      })),
    },
  ];

  const weightText = (row: DesignDto) => amountTexts(t, row.Metals.filter(isWeighed)).join(', ');
  const stoneText = (row: DesignDto) => amountTexts(t, row.Metals.filter(isStone)).join(', ');

  const columns: TableColumnsType<DesignDto> = [
    {
      key: 'name',
      title: t('catalogDesign.name'),
      render: (_value, row) => (
        <TitleCell
          leading={
            <ItemImage
              src={row.ImagePath}
              className="erp-tile"
              fallback={<InitialsTile name={row.DesignName} index={row.DesignId} />}
            />
          }
          title={<span className="erp-master-name">{row.DesignName}</span>}
          subtitle={row.SpecificationNotes}
        />
      ),
    },
    {
      key: 'code',
      title: t('catalogDesign.code'),
      render: (_value, row) => <SoftTag>{row.DesignCode}</SoftTag>,
    },
    { key: 'category', title: t('catalogDesign.category'), dataIndex: 'ItemCategoryName' },
    {
      key: 'subCategory',
      title: t('catalogDesign.subCategory'),
      dataIndex: 'ItemSubCategoryName',
    },
    {
      key: 'minorCategory',
      title: t('catalogDesign.minorCategory'),
      dataIndex: 'ItemMinorCategoryName',
    },
    {
      key: 'metals',
      title: t('catalogDesign.metals'),
      render: (_value, row) => metalNames(row),
    },
    {
      key: 'weight',
      title: t('catalogDesign.metalWeight'),
      render: (_value, row) => weightText(row) || '—',
    },
    {
      key: 'stones',
      title: t('catalogDesign.stones'),
      render: (_value, row) => (
        <TitleCell title={stoneText(row) || '—'} subtitle={row.StoneCentCode} />
      ),
    },
    {
      key: 'gross',
      title: t('catalogDesign.gross'),
      align: 'end',
      render: (_value, row) => (row.EstGrossWeight ? `≈ ${gramsText(t, row.EstGrossWeight)}` : '—'),
    },
    {
      key: 'createdAt',
      title: t('catalogDesign.createdAt'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('catalogDesign.createdBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<DesignDto>[] = [
    { header: t('catalogDesign.code'), value: (row) => row.DesignCode },
    { header: t('catalogDesign.name'), value: (row) => row.DesignName },
    { header: t('catalogDesign.category'), value: (row) => row.ItemCategoryName },
    { header: t('catalogDesign.subCategory'), value: (row) => row.ItemSubCategoryName },
    { header: t('catalogDesign.minorCategory'), value: (row) => row.ItemMinorCategoryName },
    { header: t('catalogDesign.metals'), value: metalNames },
    { header: t('catalogDesign.metalWeight'), value: weightText },
    { header: t('catalogDesign.stones'), value: stoneText },
    { header: t('catalogDesign.stoneCent'), value: (row) => row.StoneCentCode },
    { header: t('catalogDesign.grossGrams'), value: (row) => row.EstGrossWeight },
    { header: t('catalogDesign.notes'), value: (row) => row.SpecificationNotes },
    { header: t('catalogDesign.createdAt'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('catalogDesign.createdBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<DesignDto, DesignFilters>
        location={CATALOG_DESIGN_LOCATION}
        api={designApi}
        record={designRecord}
        list={list}
        title={t('catalogDesign.title')}
        subtitle={t('catalogDesign.subtitle')}
        newLabel={t('catalogDesign.new')}
        search={{
          label: t('catalogDesign.searchLabel'),
          placeholder: t('catalogDesign.searchPlaceholder'),
        }}
        filters={filters}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={DESIGN_EXPORT_FILE}
        empty={{ title: t('catalogDesign.emptyTitle'), description: t('catalogDesign.emptyText') }}
        rowHref={editPath}
        pageActions={[
          {
            key: 'import',
            label: t('catalogDesign.import'),
            icon: <AppIcon name="upload" />,
            hidden: !access.create,
            onClick: () => importing.onOpen(),
          },
        ]}
        moreActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => details.onOpen(row),
          },
          {
            key: 'copy',
            label: t('catalogDesign.copy'),
            icon: <AppIcon name="copy" />,
            hidden: !access.create,
            onClick: () => void navigate(designCopyPath(row.DesignId)),
          },
        ]}
        deleteText={(row) =>
          t(row.IsItemLinked ? 'catalogDesign.deleteLinkedText' : 'master.deleteText', {
            code: row.DesignCode,
          })
        }
        onCreate={() => void navigate(DESIGN_CREATE)}
        onEdit={(row) => void navigate(editPath(row))}
      />
      <DesignModal open={details.open} row={details.data} onClose={details.onClose} />
      <ImportModal open={importing.open} onClose={importing.onClose} />
    </>
  );
}
