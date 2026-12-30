import type { TFunction } from 'i18next';
import type { LineNote } from '@/kits/documents';
import { formatQuantity } from '@/shared/utils';
import type { LineProblem } from '../calculation';

export const problemNote = (
  t: TFunction,
  { key, max }: LineProblem,
  tone: LineNote['tone'],
): LineNote => ({ text: t(`purchaseReturn.problem.${key}`, { max: formatQuantity(max) }), tone });
