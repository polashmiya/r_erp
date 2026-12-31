import { TitleCell } from '@/shared/ui';
import { LineNotes } from './LineNotes';
import type { LineLayout } from './types';

export function LineTitle<Line>({ layout, line }: { layout: LineLayout<Line>; line: Line }) {
  return (
    <>
      <TitleCell
        title={(layout.titleOf ?? layout.nameOf)(line)}
        subtitle={layout.detailOf?.(line)}
      />
      <LineNotes layout={layout} line={line} />
    </>
  );
}
