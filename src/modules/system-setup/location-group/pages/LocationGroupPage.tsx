import { Form, type TableColumnsType } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toFilterOptions } from '@/kits/lookups';
import {
  MASTER_PAGE_SIZE,
  MasterFormModal,
  MasterListPage,
  type MasterRecord,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import { InitialsTile, SoftTag, TitleCell } from '@/shared/ui';
import { formatDate, formatNumber, type CsvColumn } from '@/shared/utils';
import { locationGroupApi, useLocationTypeOptions } from '../api';
import { LocationGroupFormFields } from '../components/LocationGroupFormFields';
import { LOCATION_GROUP_EXPORT_FILE, LOCATION_GROUP_LOCATION } from '../constants';
import type { LocationGroupDto, LocationGroupFormValues } from '../types';

type LocationGroupFilters = Record<'locationTypeId', string | null>;

const NO_FILTERS: LocationGroupFilters = { locationTypeId: null };

const NEW_VALUES: LocationGroupFormValues = { LocationGroupName: '' };

const locationGroupRecord: MasterRecord<LocationGroupDto> = {
  id: (row) => row.LocationGroupID,
  name: (row) => row.LocationGroupName,
  isActive: (row) => row.IsActive,
  updatedAt: (row) => row.ModifiedAt ?? row.CreatedAt,
};

export function LocationGroupPage() {
  const { t } = useTranslation();
  const bu = useBu();
  const list = useListState<LocationGroupFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const types = useLocationTypeOptions();
  const [form] = Form.useForm<LocationGroupFormValues>();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LocationGroupDto>();

  const initialValues = useMemo<LocationGroupFormValues>(
    () =>
      editing
        ? {
            LocationGroupName: editing.LocationGroupName,
            LocationTypeID: editing.LocationTypeID,
          }
        : NEW_VALUES,
    [editing],
  );

  const openForm = (row?: LocationGroupDto) => {
    setEditing(row);
    setOpen(true);
  };

  const columns: TableColumnsType<LocationGroupDto> = [
    {
      key: 'name',
      title: t('locationGroup.fieldName'),
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.LocationGroupName} index={row.LocationGroupID} />}
          title={<span className="erp-master-name">{row.LocationGroupName}</span>}
        />
      ),
    },
    {
      key: 'type',
      title: t('locationGroup.fieldType'),
      render: (_value, row) => <SoftTag>{row.LocationTypeName}</SoftTag>,
    },
    {
      key: 'locations',
      title: t('locationGroup.colLocations'),
      align: 'end',
      render: (_value, row) => formatNumber(row.LocationCount),
    },
    {
      key: 'createdAt',
      title: t('locationGroup.colCreated'),
      render: (_value, row) => formatDate(row.CreatedAt),
    },
    { key: 'createdBy', title: t('locationGroup.colCreatedBy'), dataIndex: 'CreatedByName' },
  ];

  const exportColumns: CsvColumn<LocationGroupDto>[] = [
    { header: t('locationGroup.fieldName'), value: (row) => row.LocationGroupName },
    { header: t('locationGroup.fieldType'), value: (row) => row.LocationTypeName },
    { header: t('locationGroup.colLocations'), value: (row) => row.LocationCount },
    { header: t('locationGroup.colCreated'), value: (row) => formatDate(row.CreatedAt) },
    { header: t('locationGroup.colCreatedBy'), value: (row) => row.CreatedByName },
  ];

  return (
    <>
      <MasterListPage<LocationGroupDto, LocationGroupFilters>
        location={LOCATION_GROUP_LOCATION}
        api={locationGroupApi}
        record={locationGroupRecord}
        list={list}
        title={t('locationGroup.title')}
        subtitle={t('locationGroup.subtitle')}
        newLabel={t('locationGroup.new')}
        search={{
          label: t('locationGroup.searchLabel'),
          placeholder: t('locationGroup.searchPlaceholder'),
        }}
        filters={[
          {
            key: 'locationTypeId',
            label: t('locationGroup.fieldType'),
            options: toFilterOptions(types.data),
          },
        ]}
        columns={columns}
        exportColumns={exportColumns}
        exportFile={LOCATION_GROUP_EXPORT_FILE}
        empty={{ title: t('locationGroup.emptyTitle'), description: t('locationGroup.emptyText') }}
        onCreate={() => openForm()}
        onEdit={openForm}
      />
      <MasterFormModal<LocationGroupDto, LocationGroupFormValues>
        open={open}
        onClose={() => setOpen(false)}
        title={
          editing
            ? t('locationGroup.editTitle', { name: editing.LocationGroupName })
            : t('locationGroup.createTitle')
        }
        subtitle={t('locationGroup.formSubtitle', { unit: bu.name })}
        form={form}
        api={locationGroupApi}
        record={locationGroupRecord}
        row={editing}
        initialValues={initialValues}
      >
        <LocationGroupFormFields editing={editing} />
      </MasterFormModal>
    </>
  );
}
