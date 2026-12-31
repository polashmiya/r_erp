import { StatusTag } from '@/shared/ui';
import { formatDelta } from '@/shared/utils';
import { changeOf, changeTone } from '../change';

export function Change({ now, past }: { now: number; past: number }) {
  const change = changeOf(now, past);
  return <StatusTag tone={changeTone(change)}>{formatDelta(change)}</StatusTag>;
}
