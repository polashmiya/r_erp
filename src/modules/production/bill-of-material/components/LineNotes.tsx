import { Typography } from 'antd';

export function LineNotes({ type, texts = [] }: { type: 'danger' | 'warning'; texts?: string[] }) {
  if (!texts.length) return null;
  return (
    <div className="erp-stack is-tight">
      {texts.map((text) => (
        <Typography.Text key={text} type={type} className="erp-text-sm">
          {text}
        </Typography.Text>
      ))}
    </div>
  );
}
