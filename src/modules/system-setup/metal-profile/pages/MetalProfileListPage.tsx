import { InputNumber, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toFilterOptions, toItems } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { AppIcon, PageState, SoftTag, StatusTag, type ListFilterDef } from '@/shared/ui';
import { formatDate, type CsvColumn } from '@/shared/utils';
import { metalProfileApi, useMetalProfileLookups, useUsedAttributes } from '../api';
import { HistoryDrawer } from '../components/HistoryDrawer';
import { MetalTypeTabs } from '../components/MetalTypeTabs';
import {
  METAL_PROFILE_EXPORT_FILE,
  METAL_PROFILE_LOCATION,
  metalProfileCreatePath,
  metalProfileEditPath,
} from '../constants';
import {
  attributeId,
  attributeItems,
  attributesOf,
  attributeText,
  isStone,
  MM_FIELDS,
  numberText,
  PURITY_FIELDS,
  rangeText,
  SIZE_FIELDS,
} from '../rules';
import type { AttributeIds, MetalProfileDto } from '../types';

type ProfileFilters = Record<
  | 'metalTypeId'
  | 'UseAsItemTypeId'
  | 'Transactions'
  | 'AcceptsPurity'
  | 'StoneSize'
  | keyof AttributeIds,
  string | null
>;

const NO_FILTERS: ProfileFilters = {
  metalTypeId: null,
  UseAsItemTypeId: null,
  Transactions: null,
  AcceptsPurity: null,
  StoneSize: null,
  KaratAttrId: null,
  GoldColorAttrId: null,
  GradeAttrId: null,
  AlloyAttrId: null,
  OriginAttrId: null,
  ShapeAttrId: null,
  ClarityAttrId: null,
  ColorAttrId: null,
};

const profileRecord: MasterRecord<MetalProfileDto> = {
  id: (row) => row.ProfileId,
  name: (row) => `${row.ProfileCode} · ${row.ProfileName}`,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

const editPath = (row: MetalProfileDto) => metalProfileEditPath(row.ProfileId);

export function MetalProfileListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lookups = useMetalProfileLookups();
  const list = useListState<ProfileFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const { metalTypeId, ...typeFilters } = list.filters;
  const types = lookups.data?.MetalTypes ?? [];
  const metal = types.find((type) => String(type.MetalTypeId) === metalTypeId) ?? types[0];
  const typeId = metal?.MetalTypeId ?? 0;
  const api = useMemo(() => metalProfileApi(typeId), [typeId]);
  const used = useUsedAttributes(typeId);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyRow, setHistoryRow] = useState<MetalProfileDto>();

  const showType = (id: string | null) => {
    list.reset();
    list.setFilter('metalTypeId', id);
  };

  const typeList = {
    ...list,
    reset: () => showType(metalTypeId),
    hasActiveFilters: !!list.search.trim() || Object.values(typeFilters).some(Boolean),
  };

  if (!metal)
    return (
      <PageState
        loading={lookups.isPending}
        missing
        missingTitle={t('metalProfile.noTypes')}
        missingDescription={lookups.error?.message}
      >
        {null}
      </PageState>
    );

  const attributes = attributesOf(metal);
  const stone = isStone(metal);
  const transactionsText = (row: MetalProfileDto) =>
    t(row.HasTransactions ? 'field.yes' : 'field.no');

  const rangeColumns: TableColumnsType<MetalProfileDto> = stone
    ? [
        {
          key: 'size',
          title: t('metalProfile.colSize'),
          align: 'end',
          render: (_value, row) => rangeText(row.SizeFromCt, row.SizeToCt),
        },
        {
          key: 'mm',
          title: t('metalProfile.colMm'),
          align: 'end',
          render: (_value, row) => rangeText(row.MmFrom, row.MmTo),
        },
      ]
    : PURITY_FIELDS.map((name) => ({
        key: name,
        title: t(`metalProfile.col${name}`),
        align: 'end',
        render: (_value: unknown, row: MetalProfileDto) => numberText(row[name]),
      }));

  const columns: TableColumnsType<MetalProfileDto> = [
    {
      key: 'name',
      title: t('metalProfile.fieldName'),
      render: (_value, row) => <span className="erp-master-name">{row.ProfileName}</span>,
    },
    {
      key: 'code',
      title: t('metalProfile.fieldCode'),
      render: (_value, row) => <SoftTag>{row.ProfileCode}</SoftTag>,
    },
    { key: 'useAs', title: t('metalProfile.fieldUseAs'), dataIndex: 'UseAsShort' },
    ...attributes.map((key) => ({
      key,
      title: t(`metalProfile.field${key}`),
      render: (_value: unknown, row: MetalProfileDto) => attributeText(row, key) ?? '—',
    })),
    ...rangeColumns,
    {
      key: 'transactions',
      title: t('metalProfile.colTransactions'),
      render: (_value, row) => (
        <StatusTag tone={row.HasTransactions ? 'info' : 'neutral'}>
          {transactionsText(row)}
        </StatusTag>
      ),
    },
    {
      key: 'createdAt',
      title: t('metalProfile.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('metalProfile.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<MetalProfileDto>[] = [
    { header: t('metalProfile.fieldName'), value: (row) => row.ProfileName },
    { header: t('metalProfile.fieldCode'), value: (row) => row.ProfileCode },
    { header: t('metalProfile.fieldUseAs'), value: (row) => row.UseAs },
    ...attributes.map((key) => ({
      header: t(`metalProfile.field${key}`),
      value: (row: MetalProfileDto) => attributeText(row, key),
    })),
    ...(stone ? [...SIZE_FIELDS, ...MM_FIELDS] : PURITY_FIELDS).map((name) => ({
      header: t(`metalProfile.field${name}`),
      value: (row: MetalProfileDto) => row[name],
    })),
    { header: t('metalProfile.colTransactions'), value: transactionsText },
    { header: t('metalProfile.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('metalProfile.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  const rangeLabel = t(stone ? 'metalProfile.filterSize' : 'metalProfile.filterPurity');
  const filters: ListFilterDef<ProfileFilters>[] = [
    {
      key: 'UseAsItemTypeId',
      label: t('metalProfile.fieldUseAs'),
      options: toFilterOptions(
        toItems(
          lookups.data?.UseAsOptions ?? [],
          (option) => option.ItemTypeId,
          (option) => option.Name,
        ),
      ),
    },
    ...attributes.map((key) => ({
      key: attributeId(key),
      label: t(`metalProfile.field${key}`),
      options: toFilterOptions(attributeItems(used.data ?? [], metal, key)),
    })),
    {
      key: stone ? 'StoneSize' : 'AcceptsPurity',
      label: rangeLabel,
      render: (value, onChange) => (
        <InputNumber<number>
          className="erp-number"
          min={0}
          controls={false}
          aria-label={rangeLabel}
          placeholder={rangeLabel}
          value={value === null ? null : Number(value)}
          onChange={(next) => onChange(next === null ? null : String(next))}
        />
      ),
    },
    {
      key: 'Transactions',
      label: t('metalProfile.colTransactions'),
      options: [
        { value: 'yes', label: t('metalProfile.withTransactions') },
        { value: 'no', label: t('metalProfile.withoutTransactions') },
      ],
    },
  ];

  return (
    <>
      <MasterListPage<MetalProfileDto, ProfileFilters>
        location={METAL_PROFILE_LOCATION}
        api={api}
        record={profileRecord}
        list={typeList}
        title={t('metalProfile.title')}
        subtitle={
          <span className="erp-stack">
            <span>{t('metalProfile.subtitle')}</span>
            <MetalTypeTabs types={types} value={typeId} onChange={(id) => showType(String(id))} />
          </span>
        }
        newLabel={t('metalProfile.new')}
        search={{
          label: t('metalProfile.searchLabel'),
          placeholder: t('metalProfile.searchPlaceholder'),
        }}
        filters={filters}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={`${METAL_PROFILE_EXPORT_FILE}_${metal.MetalName}`}
        empty={{
          title: t('metalProfile.emptyTitle', { metal: metal.MetalName }),
          description: t('metalProfile.emptyText'),
        }}
        moreActions={(row) => [
          {
            key: 'history',
            label: t('metalProfile.history'),
            icon: <AppIcon name="history" />,
            onClick: () => {
              setHistoryRow(row);
              setHistoryOpen(true);
            },
          },
        ]}
        rowHref={editPath}
        onCreate={() => void navigate(metalProfileCreatePath(typeId))}
        onEdit={(row) => void navigate(editPath(row))}
      />
      <HistoryDrawer open={historyOpen} row={historyRow} onClose={() => setHistoryOpen(false)} />
    </>
  );
}
