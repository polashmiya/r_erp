import { Button, Pagination, Skeleton, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ItemClassFilter, ItemSearch, type ItemClasses } from '@/kits/documents';
import { useDisclosure } from '@/shared/hooks';
import { ActionGroup, AppIcon, DateRangeFilter, EmptyState } from '@/shared/ui';
import { API_DATE_FORMAT } from '@/shared/utils';
import { useReturnableLines, type ReturnSource } from '../api';
import {
  grnLineProblem,
  grnVatMode,
  isOtherVat,
  isReturned,
  lineKey,
  maxReturnQty,
  mergeLines,
  returnAll,
  withQty,
} from '../calculation';
import { RETURNABLE_DAYS, RETURNABLE_PAGE_SIZE, RETURNABLE_TOP } from '../constants';
import type { GrnLine, ReturnItemDto } from '../types';
import { focusNextInput } from './focus-next-input';
import { GrnLineRow } from './GrnLineRow';
import { GrnSelect, type PickedGrn } from './GrnSelect';
import { useReturnItems } from './useReturnItems';

const NO_LINES: GrnLine[] = [];

export interface GrnLinesProps {
  value?: GrnLine[];
  onChange?: (lines: GrnLine[]) => void;
  source: ReturnSource;
  returnDate: string | null;
}

export function GrnLines(props: GrnLinesProps) {
  const { t } = useTranslation();
  const { supplierId, branchId, warehouseId } = props.source;
  if (!supplierId || !branchId || !warehouseId)
    return (
      <EmptyState
        title={t('purchaseReturn.chooseSourceTitle')}
        description={t('purchaseReturn.chooseSource')}
      />
    );
  return <ReturnableLines key={`${supplierId}:${warehouseId}`} {...props} />;
}

function ReturnableLines({
  value: chosen = NO_LINES,
  onChange,
  source,
  returnDate,
}: GrnLinesProps) {
  const { t } = useTranslation();
  const classFilter = useDisclosure();
  const [grns, setGrns] = useState<PickedGrn[]>([]);
  const [dates, setDates] = useState<[from: string | null, to: string | null]>(() => [
    dayjs().subtract(RETURNABLE_DAYS, 'day').format(API_DATE_FORMAT),
    null,
  ]);
  const [classes, setClasses] = useState<ItemClasses>({});
  const [item, setItem] = useState<ReturnItemDto>();
  const [page, setPage] = useState(1);
  const items = useReturnItems(source.supplierId, returnDate);

  const [fromDate, toDate] = grns.length ? [null, null] : dates;
  const found = useReturnableLines(
    source,
    {
      ...classes,
      grnIds: grns.map((grn) => grn.value).join(','),
      fromDate,
      toDate,
      itemId: item?.ItemId,
    },
    returnDate,
  );

  const filterBy =
    <Value,>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value);
      setPage(1);
    };

  const lines = mergeLines(chosen, found.data ?? NO_LINES);
  const lastPage = Math.max(1, Math.ceil(lines.length / RETURNABLE_PAGE_SIZE));
  const start = (Math.min(page, lastPage) - 1) * RETURNABLE_PAGE_SIZE;
  const vatMode = grnVatMode(chosen);
  const chosenCount = chosen.filter(isReturned).length;

  return (
    <div className="erp-stack">
      <div className="erp-table__filters erp-lines__filters">
        <GrnSelect source={source} value={grns} onChange={filterBy(setGrns)} />
        {!grns.length && (
          <DateRangeFilter
            label={t('purchaseReturn.received')}
            from={dates[0]}
            to={dates[1]}
            onChange={(from, to) => filterBy(setDates)([from, to])}
          />
        )}
        <div className="erp-lines__tools">
          <ItemSearch<ReturnItemDto>
            {...items}
            label={t('document.itemSearch')}
            warehouseId={source.warehouseId}
            classes={classes}
            picked={item}
            onPick={filterBy(setItem)}
            onClear={() => filterBy(setItem)(undefined)}
          />
          <Tooltip title={t('document.filterItems')}>
            <Button
              icon={<AppIcon name="filter" />}
              aria-label={t('document.filterItems')}
              aria-expanded={classFilter.open}
              onClick={classFilter.toggle}
            />
          </Tooltip>
        </div>
      </div>
      {classFilter.open && <ItemClassFilter value={classes} onChange={filterBy(setClasses)} />}

      <div className="erp-lines__bar">
        <span className="erp-cell-sub">
          {t('purchaseReturn.lineCount', { count: lines.length, chosen: chosenCount })}
          {found.data?.length === RETURNABLE_TOP &&
            ` · ${t('purchaseReturn.moreLines', { count: RETURNABLE_TOP })}`}
        </span>
        <ActionGroup
          size="small"
          actions={[
            {
              key: 'all',
              label: t('purchaseReturn.returnAll'),
              icon: <AppIcon name="check" />,
              disabled: !lines.length || found.isPlaceholderData,
              onClick: () => onChange?.(returnAll(lines)),
            },
            {
              key: 'clear',
              label: t('purchaseReturn.clearQty'),
              icon: <AppIcon name="close" />,
              hidden: !chosenCount,
              onClick: () => onChange?.([]),
            },
          ]}
        />
      </div>

      {found.isLoading && <Skeleton active />}
      {!found.isLoading && !lines.length && (
        <EmptyState
          title={t(found.isError ? 'master.loadFailed' : 'purchaseReturn.noLines')}
          description={found.error?.message || t('purchaseReturn.noLinesHint')}
        />
      )}
      {lines.length > 0 && (
        <div className="erp-subtable erp-lines" aria-busy={found.isPlaceholderData}>
          <table>
            <thead>
              <tr>
                <th>{t('table.sl')}</th>
                <th>{t('document.item')}</th>
                <th>{t('purchaseReturn.grn')}</th>
                <th className="erp-lines__num">{t('purchaseReturn.returnable')}</th>
                <th className="erp-lines__num">{t('purchaseReturn.stock')}</th>
                <th className="erp-lines__num">{t('document.cost')}</th>
                <th>{t('purchaseReturn.returnQty')}</th>
                <th className="erp-lines__num">{t('document.discount')}</th>
                <th className="erp-lines__num">{t('document.vat')}</th>
                <th className="erp-lines__num">{t('document.otherCost')}</th>
                <th className="erp-lines__num">{t('purchaseReturn.net')}</th>
              </tr>
            </thead>
            <tbody onKeyDown={focusNextInput}>
              {lines.slice(start, start + RETURNABLE_PAGE_SIZE).map((line, index) => {
                const max = maxReturnQty(line, chosen);
                return (
                  <GrnLineRow
                    key={lineKey(line)}
                    line={line}
                    serial={start + index + 1}
                    max={max}
                    problem={grnLineProblem(line, max, vatMode, returnDate)}
                    otherVat={isOtherVat(line, vatMode)}
                    onQty={(qty) => onChange?.(withQty(chosen, line, qty))}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination
        size="small"
        align="end"
        hideOnSinglePage
        showSizeChanger={false}
        current={Math.min(page, lastPage)}
        pageSize={RETURNABLE_PAGE_SIZE}
        total={lines.length}
        onChange={setPage}
      />
    </div>
  );
}
