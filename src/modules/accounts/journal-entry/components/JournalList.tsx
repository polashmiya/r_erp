import { Segmented } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { DocumentListPage, useAttempt } from '@/kits/documents';
import {
  useFetchVoucher,
  VoucherModal,
  VoucherPrint,
  type VoucherDto,
  type VoucherRef,
} from '@/kits/vouchers';
import { usePermission } from '@/shared/session';
import { AppIcon } from '@/shared/ui';
import { pendingList, postedList } from '../api';
import {
  JOURNAL_CREATE,
  journalEditPath,
  JOURNAL_LOCATION,
  JOURNAL_PENDING,
  PENDING_EXPORT_FILE,
  POSTED_EXPORT_FILE,
  SYSTEM_VOUCHER_TYPES,
  VOUCHER_TYPES,
} from '../constants';
import { newJournalFilters } from '../request';
import type { JournalRowDto } from '../types';
import { useJournalTable } from './useJournalTable';
import { usePostedActions } from './usePostedActions';

const LISTS = {
  journalPosted: {
    path: JOURNAL_LOCATION,
    api: postedList,
    rowKey: 'SubLedgerHeaderId',
    types: [...VOUCHER_TYPES, ...SYSTEM_VOUCHER_TYPES],
    exportFile: POSTED_EXPORT_FILE,
  },
  journalPending: {
    path: JOURNAL_PENDING,
    api: pendingList,
    rowKey: 'JournalVoucherHeaderId',
    types: VOUCHER_TYPES,
    exportFile: PENDING_EXPORT_FILE,
  },
} as const;

export function JournalList({ text }: { text: keyof typeof LISTS }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermission(JOURNAL_LOCATION);
  const attempt = useAttempt();
  const fetchVoucher = useFetchVoucher();
  const [defaultFilters] = useState(newJournalFilters);
  const [voucher, setVoucher] = useState<VoucherRef>();
  const [printing, setPrinting] = useState<VoucherDto>();
  const posted = usePostedActions(() => setVoucher(undefined));
  const { api, rowKey, types, exportFile } = LISTS[text];
  const isPosted = text === 'journalPosted';
  const { columns, exportColumns, filters } = useJournalTable(
    types,
    isPosted ? undefined : 'status',
  );

  const refOf = (row: JournalRowDto): VoucherRef => ({ id: row[rowKey], isPosted });

  return (
    <>
      <DocumentListPage
        text={text}
        api={api}
        defaultFilters={defaultFilters}
        filters={filters}
        summary={
          <Segmented
            className="erp-tabs"
            value={LISTS[text].path}
            options={Object.entries(LISTS).map(([key, { path }]) => ({
              value: path,
              label: t(`${key}.tab`),
            }))}
            onChange={(path) => void navigate(path)}
          />
        }
        columns={columns}
        rowKey={rowKey}
        onRowClick={(row) => setVoucher(refOf(row))}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => setVoucher(refOf(row)),
          },
          {
            key: 'edit',
            label: t('common.edit'),
            icon: <AppIcon name="edit" />,
            hidden: !access.edit || row.Status !== 'Pending',
            onClick: () => navigate(journalEditPath(row.JournalVoucherHeaderId)),
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            onClick: () => attempt(async () => setPrinting(await fetchVoucher(refOf(row)))),
          },
        ]}
        newAction={{
          key: 'new',
          label: t('journal.new'),
          icon: <AppIcon name="plus" />,
          variant: 'primary',
          hidden: !access.create,
          onClick: () => navigate(JOURNAL_CREATE),
        }}
        exportFile={exportFile}
        exportColumns={exportColumns}
      />
      <VoucherModal
        voucher={voucher}
        actionsOf={posted.actionsOf}
        onClose={() => setVoucher(undefined)}
      />
      {posted.modals}
      {printing && <VoucherPrint voucher={printing} onDone={() => setPrinting(undefined)} />}
    </>
  );
}
