import { Button } from 'antd';
import type { TableColumnsType } from 'antd';
import type { ColumnType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useHotkey } from '@/shared/hooks/useHotkey';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import { DescriptionList } from '@/shared/ui/data-display/DescriptionList';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { cellOf, partsOf } from '@/shared/ui/table/cell-value';
import type { RowAction } from '@/shared/ui/table/row-actions';
import { RowActions } from '@/shared/ui/table/RowActions';

export interface RowPreviewProps<T> {
  row: T;
  columns: TableColumnsType<T>;
  actions?: RowAction[];
  children?: ReactNode;
  onOpen: () => void;
  onClose: () => void;
}

export function RowPreview<T extends object>({
  row,
  columns,
  actions = [],
  children,
  onOpen,
  onClose,
}: RowPreviewProps<T>) {
  const { t } = useTranslation();
  const { title, status, amount, others } = partsOf(columns as ColumnType<T>[]);
  const cell = (column?: ColumnType<T>) => column && cellOf(column, row, 0);

  useHotkey('Escape', onClose);

  return (
    <aside className="erp-card erp-preview" aria-label={t('preview.title')}>
      <header className="erp-preview__head">
        <div className="erp-preview__title">
          {cell(title)}
          {cell(status)}
        </div>
        <Button
          type="text"
          icon={<AppIcon name="close" />}
          aria-label={t('common.close')}
          onClick={onClose}
        />
      </header>
      <div className="erp-preview__body">
        {amount && (
          <div className="erp-preview__amount">
            <span className="erp-cell-sub">{amount.title as ReactNode}</span>
            <strong>{cell(amount)}</strong>
          </div>
        )}
        <DescriptionList
          columns={2}
          items={others.map((column) => ({
            key: String(column.key),
            label: column.title as ReactNode,
            value: cell(column),
          }))}
        />
        {children}
      </div>
      <footer className="erp-preview__foot">
        <RowActions actions={actions.filter((action) => action.key !== 'view')} />
        <ActionGroup
          actions={[
            {
              key: 'open',
              label: t('preview.open'),
              icon: <AppIcon name="arrow-right" />,
              variant: 'primary',
              onClick: onOpen,
            },
          ]}
        />
      </footer>
    </aside>
  );
}
