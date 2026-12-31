import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Dropdown, Input, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { OptionList } from '@/shared/ui/filters/OptionList';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';

export interface BusinessUnitOption {
  id: string;
  code: string;
  name: string;
  description?: string;
}

export interface BusinessUnitSwitcherProps {
  units: BusinessUnitOption[];
  currentId: string | undefined;
  onChange: (id: string) => void;
}

const SEARCH_THRESHOLD = 8;
const detailOf = (unit: BusinessUnitOption) =>
  [unit.code, unit.description].filter(Boolean).join(' · ');

export function BusinessUnitSwitcher({ units, currentId, onChange }: BusinessUnitSwitcherProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const current = units.find((u) => u.id === currentId);
  const switchable = units.length > 1;

  const visible = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    if (!needle) return units;
    return units.filter(
      (u) =>
        u.name.toLocaleLowerCase().includes(needle) || u.code.toLocaleLowerCase().includes(needle),
    );
  }, [units, search]);

  const trigger = (
    <button
      type="button"
      className="erp-pill"
      aria-label={t('shell.switchBusinessUnit')}
      disabled={!switchable}
      onClick={phone ? () => setOpen(true) : undefined}
    >
      <span className="erp-pill__dot" />
      <span className="erp-pill__label">{t('shell.bu')}</span>
      <span className="erp-pill__name">{current?.name ?? t('shell.businessUnit')}</span>
      {switchable && (
        <span className="erp-pill__chev">
          <AppIcon name="down" />
        </span>
      )}
    </button>
  );

  if (!switchable) return trigger;

  if (phone)
    return (
      <>
        {trigger}
        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title={t('shell.switchBusinessUnit')}
        >
          <OptionList
            label={t('shell.businessUnit')}
            options={units.map((unit) => ({
              value: unit.id,
              label: unit.name,
              detail: detailOf(unit),
            }))}
            chosen={currentId ? [currentId] : []}
            onPick={({ value }) => {
              setOpen(false);
              if (value !== currentId) onChange(value);
            }}
          />
        </BottomSheet>
      </>
    );

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      onOpenChange={(open) => !open && setSearch('')}
      popupRender={(menu) => (
        <div className="erp-popover erp-bu-menu">
          <div className="erp-bu-menu__head">
            <Typography.Text type="secondary" className="erp-text-sm erp-text-strongish">
              {t('shell.switchBusinessUnit')}
            </Typography.Text>
            {units.length > SEARCH_THRESHOLD && (
              <Input
                size="small"
                allowClear
                autoFocus
                placeholder={t('shell.searchBusinessUnit')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="erp-bu-menu__search"
              />
            )}
          </div>
          {menu}
        </div>
      )}
      menu={{
        style: { boxShadow: 'none', background: 'transparent' },
        items: visible.map((unit) => ({
          key: unit.id,
          label: (
            <span className="erp-option">
              <Typography.Text strong={unit.id === currentId}>{unit.name}</Typography.Text>
              <Typography.Text type="secondary" className="erp-text-sm">
                {detailOf(unit)}
              </Typography.Text>
            </span>
          ),
          extra:
            unit.id === currentId ? (
              <AppIcon name="check" className="erp-text-primary" />
            ) : undefined,
        })),
        onClick: ({ key }) => key !== currentId && onChange(key),
      }}
    >
      {trigger}
    </Dropdown>
  );
}
