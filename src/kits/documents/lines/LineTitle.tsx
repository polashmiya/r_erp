import { Typography } from 'antd';
import { TitleCell } from '@/shared/ui';
import type { LineLayout } from './types';

export function LineTitle<Line>({ layout, line }: { layout: LineLayout<Line>; line: Line }) {
  return (
    <>
      <TitleCell
        title={(layout.titleOf ?? layout.nameOf)(line)}
        subtitle={layout.detailOf?.(line)}
      />
      {layout.notesOf?.(line).map((note, index) => (
        <Typography.Text key={index} type={note.tone} className="erp-line__note">
          {note.text}
        </Typography.Text>
      ))}
    </>
  );
}
