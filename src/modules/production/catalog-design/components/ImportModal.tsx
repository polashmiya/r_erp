import { Alert, App, Button, Typography, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MASTER_PAGE_SIZE, messageOf } from '@/kits/master-data';
import { languages } from '@/shared/i18n';
import { AppIcon, AppModal, DataTable, Dropzone, StatusTag } from '@/shared/ui';
import { downloadXlsx, readSheetRows } from '@/shared/utils';
import { useCheckImport, useImportDesigns } from '../api';
import { DESIGN_TEMPLATE_FILE, IMPORT_ACCEPT, IMPORT_COLUMNS } from '../constants';
import { importColumns, toImportRows } from '../import-sheet';
import type { DesignImportResultDto, DesignImportRowDto, DesignImportRowResultDto } from '../types';

const PROBLEM_BREAK = '; ';
const FIRST_PAGE = { page: 1, pageSize: MASTER_PAGE_SIZE };

export function ImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const checkImport = useCheckImport();
  const importDesigns = useImportDesigns();
  const [isChecking, setIsChecking] = useState(false);
  const [rows, setRows] = useState<DesignImportRowDto[]>([]);
  const [result, setResult] = useState<DesignImportResultDto>();
  const [error, setError] = useState<string>();
  const [page, setPage] = useState(FIRST_PAGE);

  const reset = () => {
    setResult(undefined);
    setError(undefined);
    setPage(FIRST_PAGE);
  };

  const close = () => {
    reset();
    onClose();
  };

  const read = async (file?: File) => {
    if (!file) return;
    reset();
    setIsChecking(true);
    try {
      const table = await readSheetRows(file).catch(() => null);
      const found =
        table &&
        toImportRows(table, (column) => languages.map((lng) => t(IMPORT_COLUMNS[column], { lng })));
      if (!found) throw new Error(t('catalogDesign.importUnreadable'));
      setRows(found);
      setResult(await checkImport(found));
    } catch (reason) {
      setError(messageOf(reason, t('master.failed')));
    } finally {
      setIsChecking(false);
    }
  };

  const runImport = async () => {
    try {
      const { ImportedCount } = await importDesigns.mutateAsync(rows);
      void message.success(t('catalogDesign.imported', { count: ImportedCount }));
      close();
    } catch (reason) {
      setError(messageOf(reason, t('master.failed')));
    }
  };

  const downloadTemplate = () =>
    downloadXlsx(
      DESIGN_TEMPLATE_FILE,
      [],
      importColumns.map((column) => ({ header: t(IMPORT_COLUMNS[column]), value: () => null })),
    );

  const columns: TableColumnsType<DesignImportRowResultDto> = [
    { key: 'row', title: t('table.sl'), dataIndex: 'RowNumber' },
    { key: 'name', title: t('catalogDesign.name'), dataIndex: 'DesignName' },
    {
      key: 'result',
      title: t('catalogDesign.importResult'),
      render: (_value, row) =>
        row.IsValid ? (
          <StatusTag tone="success">{t('catalogDesign.importReady')}</StatusTag>
        ) : (
          <div className="erp-stack is-tight">
            {row.Message.split(PROBLEM_BREAK).map((problem) => (
              <Typography.Text key={problem} type="danger" className="erp-text-sm">
                {problem}
              </Typography.Text>
            ))}
          </div>
        ),
    },
    {
      key: 'code',
      title: t('catalogDesign.code'),
      render: (_value, row) => row.DesignCode ?? t('catalogDesign.importAuto'),
    },
    { key: 'sub', title: t('catalogDesign.subCategory'), dataIndex: 'ItemSubCategoryName' },
    { key: 'minor', title: t('catalogDesign.minorCategory'), dataIndex: 'ItemMinorCategoryName' },
    {
      key: 'metals',
      title: t('catalogDesign.metals'),
      render: (_value, row) => row.Metals.join(', '),
    },
  ];

  const start = (page.page - 1) * page.pageSize;

  return (
    <AppModal
      open={open}
      onClose={close}
      size="lg"
      title={t('catalogDesign.importTitle')}
      subtitle={t('catalogDesign.importHint')}
      onOk={result && runImport}
      okText={t('catalogDesign.importRows', { count: result?.ValidRows ?? 0 })}
      okLoading={importDesigns.isPending}
      okDisabled={!result?.ValidRows}
    >
      <div className="erp-stack">
        <Dropzone
          accept={IMPORT_ACCEPT}
          multiple={false}
          disabled={isChecking || importDesigns.isPending}
          onChange={(files) => void read(files[0]?.originFileObj)}
        />
        <span>
          <Button type="link" icon={<AppIcon name="download" />} onClick={downloadTemplate}>
            {t('catalogDesign.template')}
          </Button>
        </span>
        {error && <Alert type="error" showIcon title={error} />}
        {result && (
          <>
            <Alert
              type={result.InvalidRows ? 'warning' : 'success'}
              showIcon
              title={t('catalogDesign.importSummary', {
                valid: result.ValidRows,
                total: result.TotalRows,
              })}
            />
            <DataTable<DesignImportRowResultDto>
              settingsKey="catalog-design-import"
              rowKey="RowNumber"
              columns={columns}
              dataSource={result.Rows.slice(start, start + page.pageSize)}
              pagination={{
                ...page,
                total: result.Rows.length,
                onChange: (next, pageSize) => setPage({ page: next, pageSize }),
              }}
            />
          </>
        )}
      </div>
    </AppModal>
  );
}
