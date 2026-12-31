import { Alert, Button, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAttempt } from '@/kits/documents';
import { AppIcon, AppModal } from '@/shared/ui';
import { useFindBarcodes, type BarcodeItemDto } from '../api';
import { MAX_ITEMS } from '../constants';

export function PasteBarcodes({ onFound }: { onFound: (items: BarcodeItemDto[]) => void }) {
  const { t } = useTranslation();
  const attempt = useAttempt();
  const find = useFindBarcodes();
  const [isOpen, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [isChecking, setChecking] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const barcodes = [...new Set(text.split(/[\s,]+/).filter(Boolean))];
  const isTooLong = barcodes.length > MAX_ITEMS;

  const change = (next: string) => {
    setText(next);
    setMissing([]);
  };
  const close = () => {
    setOpen(false);
    change('');
  };
  const check = async () => {
    setChecking(true);
    await attempt(async () => {
      const items = await find(barcodes);
      const absent = items.filter(({ IsExist }) => !IsExist).map(({ BarCode }) => BarCode);
      onFound(items.filter(({ IsExist }) => IsExist));
      if (absent.length) setMissing(absent);
      else close();
    });
    setChecking(false);
  };

  return (
    <>
      <Button block icon={<AppIcon name="scan" />} onClick={() => setOpen(true)}>
        {t('analysis.pasteBarcodes')}
      </Button>
      <AppModal
        open={isOpen}
        size="sm"
        title={t('analysis.pasteBarcodes')}
        subtitle={t('analysis.pasteHint', { max: MAX_ITEMS })}
        actions={[
          { key: 'close', label: t('common.close'), variant: 'text', onClick: close },
          {
            key: 'choose',
            label: t('analysis.pasteChoose'),
            variant: 'primary',
            disabled: !barcodes.length || isTooLong,
            loading: isChecking,
            onClick: () => void check(),
          },
        ]}
        onClose={close}
      >
        <div className="erp-stack">
          <Input.TextArea
            autoFocus
            rows={6}
            aria-label={t('analysis.pasteBarcodes')}
            value={text}
            onChange={(event) => change(event.target.value)}
          />
          {isTooLong && (
            <Alert type="error" showIcon title={t('analysis.pasteTooLong', { max: MAX_ITEMS })} />
          )}
          {missing.length > 0 && (
            <Alert
              type="warning"
              showIcon
              title={t('analysis.pasteMissing')}
              description={missing.join(', ')}
            />
          )}
        </div>
      </AppModal>
    </>
  );
}
