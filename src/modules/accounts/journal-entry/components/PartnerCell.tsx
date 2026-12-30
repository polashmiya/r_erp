import { useTranslation } from 'react-i18next';
import { SearchBox } from '@/kits/documents';
import { usePartnerSearch } from '../api';
import { partnerTypeOf } from '../lines';
import type { JournalOptionDto, VoucherLine } from '../types';

export function PartnerCell({
  line,
  onPick,
}: {
  line: VoucherLine;
  onPick: (partner: JournalOptionDto) => void;
}) {
  const { t } = useTranslation();
  const optionsFor = usePartnerSearch(line.ChartOfAccId);
  const partnerType = partnerTypeOf(line.ChartOfAccId);
  if (!partnerType) return line.PartnerName;
  return (
    <SearchBox<JournalOptionDto>
      label={`${t(`journal.${partnerType}`)}: ${line.ChartOfAccName}`}
      placeholder={t('journal.partnerPlaceholder')}
      optionsFor={optionsFor}
      picked={
        line.PartnerId
          ? { Value: line.PartnerId, Label: line.PartnerName ?? '', Code: null }
          : undefined
      }
      idOf={(row) => row.Value}
      nameOf={(row) => row.Label}
      detailOf={(row) => row.Code ?? ''}
      onPick={onPick}
    />
  );
}
