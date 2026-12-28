import { Form, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toFilterOptions, useBranchOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterFormModal,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import {
  useLocationGroupOptions,
  useLocationTypeOptions,
} from '@/modules/system-setup/location-group/api';
import { useListState } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { FilterSelect, InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { locationApi } from '../api';
import { LocationFormFields } from '../components/LocationFormFields';
import { LOCATION_EXPORT_FILE, LOCATION_LOCATION } from '../constants';
import type { LocationDto, LocationFormValues } from '../types';

type LocationFilters = Record<'branchIds' | 'locationTypeId' | 'locationGroupId', string | null>;

const NO_FILTERS: LocationFilters = {
  branchIds: null,
  locationTypeId: null,
  locationGroupId: null,
};

const NEW_VALUES: LocationFormValues = { LocationName: '' };

const locationRecord: MasterRecord<LocationDto> = {
  id: (row) => row.LocationID,
  name: (row) => row.LocationName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function LocationPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<LocationFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const branches = useBranchOptions();
  const types = useLocationTypeOptions();
  const groups = useLocationGroupOptions(Number(list.filters.locationTypeId) || undefined, false);
  const [form] = Form.useForm<LocationFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LocationDto>();

  const initialValues = useMemo<LocationFormValues>(
    () =>
      editing
        ? {
            LocationName: editing.LocationName,
            LocationTypeID: editing.LocationTypeID,
            LocationGroupID: editing.LocationGroupID || undefined,
            BranchID: editing.BranchID,
            WarehouseID: editing.WarehouseID,
            Remarks: editing.Remarks,
          }
        : NEW_VALUES,
    [editing],
  );

  const openForm = (row?: LocationDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<LocationDto> = [
    {
      key: 'name',
      title: t('location.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.LocationName} index={row.LocationID} />}
          title={<span className="erp-master-name">{row.LocationName}</span>}
        />
      ),
    },
    { key: 'branch', title: t('location.fieldBranch'), dataIndex: 'BranchName' },
    { key: 'warehouse', title: t('location.fieldWarehouse'), dataIndex: 'WarehouseName' },
    {
      key: 'type',
      title: t('location.fieldType'),
      render: (_value, row) => <SoftTag>{row.LocationTypeName}</SoftTag>,
    },
    { key: 'group', title: t('location.fieldGroup'), dataIndex: 'LocationGroupName' },
    {
      key: 'remarks',
      title: t('location.fieldRemarks'),
      render: (_value, row) =>
        row.Remarks && (
          <span className="erp-cell-clip" title={row.Remarks}>
            {row.Remarks}
          </span>
        ),
    },
    {
      key: 'counters',
      title: t('location.colCounters'),
      align: 'end',
      render: (_value, row) => formatNumber(row.CounterCount),
    },
    {
      key: 'createdAt',
      title: t('location.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('location.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<LocationDto>[] = [
    { header: t('location.fieldName'), value: (row) => row.LocationName },
    { header: t('location.fieldBranch'), value: (row) => row.BranchName },
    { header: t('location.fieldWarehouse'), value: (row) => row.WarehouseName },
    { header: t('location.fieldType'), value: (row) => row.LocationTypeName },
    { header: t('location.fieldGroup'), value: (row) => row.LocationGroupName },
    { header: t('location.fieldRemarks'), value: (row) => row.Remarks },
    { header: t('location.colCounters'), value: (row) => row.CounterCount },
    { header: t('location.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('location.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<LocationDto, LocationFilters>
        location={LOCATION_LOCATION}
        api={locationApi}
        record={locationRecord}
        list={list}
        title={t('location.title')}
        subtitle={t('location.subtitle')}
        newLabel={t('location.new')}
        search={{ label: t('location.searchLabel'), placeholder: t('location.searchPlaceholder') }}
        filters={[
          {
            key: 'branchIds',
            label: t('location.fieldBranch'),
            options: toFilterOptions(branches.data),
          },
          {
            key: 'locationTypeId',
            label: t('location.fieldType'),
            render: (value, onChange) => (
              <FilterSelect
                label={t('location.fieldType')}
                options={toFilterOptions(types.data)}
                value={value}
                onChange={(next) => {
                  onChange(next);
                  list.setFilter('locationGroupId', null);
                }}
              />
            ),
          },
          {
            key: 'locationGroupId',
            label: t('location.fieldGroup'),
            options: toFilterOptions(groups.data),
          },
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={LOCATION_EXPORT_FILE}
        empty={{ title: t('location.emptyTitle'), description: t('location.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<LocationDto, LocationFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('location.editTitle', { name: editing.LocationName })
            : t('location.createTitle')
        }
        subtitle={t('location.formSubtitle', { unit: bu.name })}
        form={form}
        api={locationApi}
        record={locationRecord}
        row={editing}
        initialValues={initialValues}
      >
        <LocationFormFields editing={editing} />
      </MasterFormModal>
    </>
  );
}
