import { Typography } from 'antd';
import type { LineLayout } from './types';

export function LineNotes<Line>({ layout, line }: { layout: LineLayout<Line>; line: Line }) {
  return layout.notesOf?.(line).map((note, index) => (
    <Typography.Text key={index} type={note.tone} className="erp-line__note">
      {note.text}
    </Typography.Text>
  ));
}
