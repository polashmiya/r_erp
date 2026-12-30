import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  MASTER_PAGE_SIZE,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  InitialsTile,
  ItemImage,
  SoftTag,
  StatusTag,
  TitleCell,
  type ListFilterDef,
} from '@/shared/ui';
import { formatMoney, type CsvColumn } from '@/shared/utils';
import { bomApi } from '../api';
import {
  BOM_CREATE,
  BOM_EXPORT_FILE,
  BOM_LOCATION,
  bomEditPath,
  bomViewPath,
  TARGET_TYPES,
} from '../constants';
import { amountText, lotText } from '../texts';
import type { BomFilters, BomListRowDto } from '../types';
import { useDefaultAction } from '../useDefaultAction';

const NO_FILTERS: BomFilters = { targetType: null, defaultOnly: null };

const bomRecord: MasterRecord<BomListRowDto> = {
  id: (row) => row.BomId,
  name: (row) => `${row.BomCode} · ${row.BomName}`,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.UpdatedAt,
  locks: ({ Actions }) => ({
    edit: Actions.EditBlockedReason,
    delete: Actions.DeleteBlockedReason,
    status: Actions.DeactivateBlockedReason,
  }),
};

const viewPath = (row: BomListRowDto) => bomViewPath(row.BomId);

export function BomListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(BOM_LOCATION);
  const defaultAction = useDefaultAction();
  const list = useListState<BomFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });

  const filters: ListFilterDef<BomFilters>[] = [
    {
      key: 'targetType',
      label: t('bom.targetType'),
      options: TARGET_TYPES.map((value) => ({ value, label: t(`bom.target.${value}`) })),
    },
    {
      key: 'defaultOnly',
      label: t('bom.default'),
      options: [{ value: String(true), label: t('bom.defaultOnly') }],
    },
  ];

  const columns: TableColumnsType<BomListRowDto> = [
    {
      key: 'name',
      title: t('bom.name'),
      render: (_value, row) => (
        <TitleCell
          title={
            <>
              <span className="erp-master-name">{row.BomName}</span>{' '}
              {row.IsDefault && <StatusTag tone="primary">{t('bom.default')}</StatusTag>}
            </>
          }
          subtitle={
            row.Actions.IsInProduction &&
            t('bom.inProduction', { count: row.Actions.RunningJobCards })
          }
        />
      ),
    },
    {
      key: 'code',
      title: t('bom.code'),
      render: (_value, row) => <SoftTag>{row.BomCode}</SoftTag>,
    },
    {
      key: 'target',
      title: t('bom.designOrItem'),
      render: (_value, { Target }) => (
        <TitleCell
          leading={
            <ItemImage
              src={Target.ImagePath}
              className="erp-tile"
              fallback={<InitialsTile name={Target.Name} index={Target.Code.length} />}
            />
          }
          title={Target.Code}
          subtitle={Target.Name}
        />
      ),
    },
    {
      key: 'lot',
      title: t('bom.lotSize'),
      align: 'end',
      render: (_value, row) => lotText(row.LotSize, row.Target.LotUom),
    },
    {
      key: 'materials',
      title: t('bom.materials'),
      align: 'end',
      dataIndex: 'MaterialCount',
    },
    {
      key: 'cost',
      title: t('bom.costPerUnit'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatMoney(row.StdCostPerUnit),
    },
    {
      key: 'gross',
      title: t('bom.grossPerUnit'),
      align: 'end',
      render: (_value, row) =>
        row.GrossWeightPerUnit === null ? '—' : amountText(row.GrossWeightPerUnit, 'gram'),
    },
    {
      key: 'stoneCent',
      title: t('bom.stoneCent'),
      render: (_value, row) => row.StoneCent || '—',
    },
    { key: 'updatedBy', title: t('bom.updatedBy'), dataIndex: 'UpdatedByName' },
  ];

  const exportColumns: CsvColumn<BomListRowDto>[] = [
    { header: t('bom.code'), value: (row) => row.BomCode },
    { header: t('bom.name'), value: (row) => row.BomName },
    { header: t('bom.default'), value: (row) => (row.IsDefault ? t('common.yes') : '') },
    { header: t('bom.targetType'), value: (row) => t(`bom.target.${row.Target.TargetType}`) },
    { header: t('bom.targetCode'), value: (row) => row.Target.Code },
    { header: t('bom.targetName'), value: (row) => row.Target.Name },
    { header: t('bom.lotSize'), value: (row) => row.LotSize },
    { header: t('bom.lotUnit'), value: (row) => row.Target.LotUom },
    { header: t('bom.materials'), value: (row) => row.MaterialCount },
    { header: t('bom.costPerUnit'), value: (row) => row.StdCostPerUnit },
    { header: t('bom.grossGrams'), value: (row) => row.GrossWeightPerUnit },
    { header: t('bom.stoneCent'), value: (row) => row.StoneCent },
    { header: t('bom.updatedBy'), value: (row) => row.UpdatedByName },
  ];

  return (
    <MasterListPage<BomListRowDto, BomFilters>
      location={BOM_LOCATION}
      api={bomApi}
      record={bomRecord}
      list={list}
      title={t('bom.title')}
      subtitle={t('bom.subtitle')}
      newLabel={t('bom.new')}
      search={{ label: t('bom.searchLabel'), placeholder: t('bom.searchPlaceholder') }}
      filters={filters}
      columns={columns}
      exportColumns={exportColumns}
      exportFile={BOM_EXPORT_FILE}
      empty={{ title: t('bom.emptyTitle'), description: t('bom.emptyText') }}
      rowHref={viewPath}
      moreActions={(row) => [
        {
          key: 'view',
          label: t('common.view'),
          icon: <AppIcon name="eye" />,
          onClick: () => void navigate(viewPath(row)),
        },
        { ...defaultAction(row), hidden: !access.edit },
      ]}
      onCreate={() => void navigate(BOM_CREATE)}
      onEdit={(row) => void navigate(bomEditPath(row.BomId))}
    />
  );
}
