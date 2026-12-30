import { Form, type FormItemProps } from 'antd';
import { useIsPhone } from '@/shared/hooks';
import { DetailSection } from '@/shared/ui';

export interface LinesSectionProps extends FormItemProps {
  title: string;
  description?: string;
  keyboardHint?: string;
}

export function LinesSection({ title, description, keyboardHint, ...field }: LinesSectionProps) {
  const phone = useIsPhone();
  return (
    <DetailSection
      title={title}
      description={[description, !phone && keyboardHint].filter(Boolean).join(' ')}
    >
      <Form.Item validateStatus="" className="erp-lines__field" {...field} />
    </DetailSection>
  );
}
