import { Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import { DocumentTotals } from '@/kits/documents';
import { DetailSection, InitialsTile, ItemImage, TitleCell } from '@/shared/ui';
import { costRows, weightRows } from '../texts';
import type { BomDesignCardDto, BomSummaryDto } from '../types';

export function CostCard({ summary, unit }: { summary: BomSummaryDto; unit: string }) {
  const { t } = useTranslation();
  return (
    <DetailSection title={t('bom.costTitle')}>
      <DocumentTotals rows={costRows(t, summary, unit)} />
    </DetailSection>
  );
}

export function WeightCard({ summary, unit }: { summary: BomSummaryDto; unit: string }) {
  const { t } = useTranslation();
  return (
    <DetailSection title={t('bom.weightTitle')}>
      <DocumentTotals rows={weightRows(t, summary, unit)} />
    </DetailSection>
  );
}

export function DesignCard({ design }: { design: BomDesignCardDto }) {
  const { t } = useTranslation();
  return (
    <div className="erp-stack">
      <TitleCell
        leading={
          <ItemImage
            src={design.ImagePath}
            className="erp-tile"
            fallback={<InitialsTile name={design.DesignName} index={design.DesignId} />}
          />
        }
        title={`${design.DesignCode} · ${design.DesignName}`}
        subtitle={[design.CategoryName, design.SubCategoryName, design.MinorCategoryName]
          .filter(Boolean)
          .join(' › ')}
      />
      {design.RequiredMetals.length > 0 && (
        <span className="erp-cell-sub">
          {t('bom.requiredMetals', { metals: design.RequiredMetals.join(', ') })}
        </span>
      )}
    </div>
  );
}

export function TextAlert({
  type,
  title,
  texts,
}: {
  type: 'warning' | 'error';
  title: string;
  texts: string[];
}) {
  return (
    <Alert
      type={type}
      showIcon
      title={title}
      description={
        <div className="erp-stack is-tight">
          {texts.map((text) => (
            <span key={text}>{text}</span>
          ))}
        </div>
      }
    />
  );
}
