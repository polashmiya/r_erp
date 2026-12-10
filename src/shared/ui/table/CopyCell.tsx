import { App } from 'antd';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { copyText } from './copy-text';

const isEmpty = (value: ReactNode) =>
  value === null || value === undefined || value === '' || value === false;

export function CopyCell({ end = false, children }: { end?: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const content = useRef<HTMLSpanElement>(null);

  if (isEmpty(children)) return null;

  const copy = (event: MouseEvent) => {
    event.stopPropagation();
    const text = copyText(content.current);
    if (!text) return;
    navigator.clipboard.writeText(text).then(
      () => void message.success(t('table.copied')),
      () => void message.error(t('table.copyFailed')),
    );
  };

  return (
    <span className={end ? 'erp-copy-cell is-end' : 'erp-copy-cell'}>
      <span ref={content}>{children}</span>
      <button
        type="button"
        className="erp-copy-cell__btn"
        title={t('table.copy')}
        aria-label={t('table.copy')}
        onClick={copy}
      >
        <AppIcon name="copy" />
      </button>
    </span>
  );
}
