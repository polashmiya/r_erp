import { Image } from 'antd';
import { useTranslation } from 'react-i18next';
import { AppModal, DescriptionList } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import { amountTexts, gramsText } from '../amounts';
import { classText, metalNames } from '../request';
import type { DesignDto } from '../types';

export function DesignModal({
  open,
  row,
  onClose,
}: {
  open: boolean;
  row?: DesignDto;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  if (!row) return null;

  const facts: [label: string, value: string | null, wide?: boolean][] = [
    [t('catalogDesign.sectionClass'), classText(row), true],
    [t('catalogDesign.metals'), metalNames(row), true],
    [t('catalogDesign.amounts'), amountTexts(t, row.Metals).join(' · '), true],
    [t('catalogDesign.stoneCent'), row.StoneCentCode],
    [t('catalogDesign.gross'), row.EstGrossWeight && gramsText(t, row.EstGrossWeight)],
    [t('catalogDesign.notes'), row.SpecificationNotes, true],
    [t('catalogDesign.createdBy'), row.CreatedByName],
    [t('catalogDesign.createdAt'), formatDateTime(row.CreatedAt)],
    [t('master.colStatus'), t(row.IsActive ? 'master.active' : 'master.inactive')],
  ].map(([label, value, wide]) => [label as string, (value || null) as string | null, !!wide]);

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={row.DesignName}
      subtitle={row.DesignCode}
      hideFooter
    >
      <div className="erp-stack">
        {row.ImagePath && (
          <Image src={row.ImagePath} alt={row.DesignName} className="erp-imagedrop__img" />
        )}
        <DescriptionList
          columns={2}
          items={facts.map(([label, value, wide]) => ({ key: label, label, value, wide }))}
        />
      </div>
    </AppModal>
  );
}
