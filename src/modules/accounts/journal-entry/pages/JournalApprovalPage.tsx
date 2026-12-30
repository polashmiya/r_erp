import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DocumentListPage } from '@/kits/documents';
import { VoucherModal } from '@/kits/vouchers';
import { AppIcon } from '@/shared/ui';
import { approvalList } from '../api';
import { useJournalTable } from '../components/useJournalTable';
import { useVoucherApproval } from '../components/useVoucherApproval';
import { APPROVAL_EXPORT_FILE, VOUCHER_TYPES } from '../constants';
import { APPROVAL_FILTERS } from '../request';
import type { JournalRowDto } from '../types';

export function JournalApprovalPage() {
  const { t } = useTranslation();
  const [opened, setOpened] = useState<JournalRowDto>();
  const { columns, exportColumns, filters } = useJournalTable(VOUCHER_TYPES, 'maker');
  const { actionsOf, approvalModal } = useVoucherApproval(() => setOpened(undefined));

  return (
    <>
      <DocumentListPage
        text="journalApproval"
        api={approvalList}
        defaultFilters={APPROVAL_FILTERS}
        filters={filters}
        columns={columns}
        rowKey="JournalVoucherHeaderId"
        onRowClick={setOpened}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('common.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => setOpened(row),
          },
          ...actionsOf([row]),
        ]}
        bulkActions={actionsOf}
        exportFile={APPROVAL_EXPORT_FILE}
        exportColumns={exportColumns}
      />
      <VoucherModal
        voucher={opened && { id: opened.JournalVoucherHeaderId, isPosted: false }}
        actionsOf={({ Status }) => (opened && Status === 'Pending' ? actionsOf([opened]) : [])}
        onClose={() => setOpened(undefined)}
      />
      {approvalModal}
    </>
  );
}
