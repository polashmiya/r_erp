import { Button } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui';
import { LineFields } from './LineFields';
import { LineTitle } from './LineTitle';
import type { LineHandlers, LineLayout } from './types';

export function LinePanel<Line>({
  layout,
  line,
  onChange,
  onClose,
  children,
}: {
  layout: LineLayout<Line>;
  line: Line;
  onChange: LineHandlers<Line>['onChange'];
  onClose: () => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <aside className="erp-line-panel" aria-label={t('document.lineDetails')}>
      <header className="erp-line-panel__head">
        <LineTitle layout={layout} line={line} />
        <Button
          type="text"
          size="small"
          icon={<AppIcon name="close" />}
          aria-label={t('common.close')}
          onClick={onClose}
        />
      </header>
      <LineFields
        layout={layout}
        columns={layout.columns.filter((column) => column.inPanel)}
        line={line}
        onChange={onChange}
      />
      {children}
    </aside>
  );
}
