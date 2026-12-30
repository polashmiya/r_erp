import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Input } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, BottomSheet, NumberStepper, TitleCell } from '@/shared/ui';
import { useItemSearch } from '../api';
import { exactFirst } from '../entry-text';
import type { ItemPick, ItemSource, SearchedItem } from '../types';
import { useCamera } from './useCamera';

export interface ScanSheetProps<Item extends SearchedItem> {
  open: boolean;
  source: ItemSource<Item>;
  warehouseId?: number;
  onAdd: (picks: ItemPick<Item>[]) => void;
  onClose: () => void;
}

function Scanner<Item extends SearchedItem>({
  source,
  warehouseId,
  onAdd,
  onClose,
}: Omit<ScanSheetProps<Item>, 'open'>) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const optionsFor = useItemSearch<Item>({ url: source.url, params: source.params, warehouseId });
  const [scanned, setScanned] = useState<ItemPick<Item>[]>([]);
  const [problem, setProblem] = useState<string>();
  const [typed, setTyped] = useState('');
  const busy = useRef(false);

  const setQty = (item: Item, qtyOf: (qty: number) => number) =>
    setScanned((all) => {
      const old = all.find((pick) => pick.item.ItemId === item.ItemId);
      const qty = qtyOf(old?.qty ?? 0);
      const rest = all.filter((pick) => pick !== old);
      return qty > 0 ? [{ item, qty }, ...rest] : rest;
    });

  const find = async (code: string) => {
    if (busy.current || !code.trim()) return;
    busy.current = true;
    const term = code.trim();
    try {
      const { queryKey, queryFn } = optionsFor(term);
      const codesOf = (item: Item) => [item.BarCode, item.Barcode, item.ItemCode];
      const [item] = exactFirst(await client.fetchQuery({ queryKey, queryFn }), term, codesOf);
      const blocked = item && source.blockedText?.(item);
      setProblem(item ? blocked : t('document.itemNotFound', { term }));
      if (item && !blocked) setQty(item, (qty) => qty + 1);
      setTyped('');
    } catch (error) {
      setProblem(messageOf(error, t('master.failed')));
    } finally {
      busy.current = false;
    }
  };

  const camera = useCamera(true, (code) => void find(code));
  const hasCamera = camera.state === 'starting' || camera.state === 'on';

  return (
    <div className="erp-finder">
      {hasCamera ? (
        <div className="erp-scan">
          <video ref={camera.video} muted playsInline aria-label={t('document.scanHint')} />
          <span className="erp-scan__frame" />
          {camera.torch !== null && (
            <Button
              className="erp-scan__torch"
              icon={<AppIcon name="torch" />}
              aria-pressed={camera.torch}
              onClick={() => void camera.toggleTorch()}
            >
              {t('document.torch')}
            </Button>
          )}
        </div>
      ) : (
        <Alert
          type="info"
          showIcon
          title={t(camera.state === 'blocked' ? 'document.scanBlocked' : 'document.scanNoCamera')}
        />
      )}
      <Input.Search
        value={typed}
        autoFocus={!hasCamera}
        enterButton={t('document.add')}
        aria-label={t('document.scanType')}
        placeholder={t('document.scanType')}
        onChange={(event) => setTyped(event.target.value)}
        onSearch={(code) => void find(code)}
      />
      {problem && <Alert type="error" showIcon title={problem} />}
      <ul className="erp-pick erp-finder__list" aria-label={t('document.scanLast')}>
        {scanned.map(({ item, qty }) => (
          <li key={item.ItemId}>
            <TitleCell title={item.ItemName} subtitle={source.detailOf(item)} />
            <NumberStepper
              aria-label={`${t('document.qty')}: ${item.ItemName}`}
              value={qty}
              precision={undefined}
              onChange={(value) => setQty(item, () => value ?? 0)}
            />
          </li>
        ))}
      </ul>
      <Button
        type="primary"
        block
        size="large"
        disabled={!scanned.length}
        onClick={() => {
          onAdd(scanned);
          onClose();
        }}
      >
        {t('document.addItems', { count: scanned.length })}
      </Button>
    </div>
  );
}

export function ScanSheet<Item extends SearchedItem>({ open, ...props }: ScanSheetProps<Item>) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      open={open}
      onClose={props.onClose}
      full
      title={t('document.scanTitle')}
      subtitle={t('document.scanHint')}
    >
      <Scanner {...props} />
    </BottomSheet>
  );
}
