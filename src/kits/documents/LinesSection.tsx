import { Form, type FormItemProps } from 'antd';
import { useIsPhone } from '@/shared/hooks';
import { DetailSection, usePhoneForm } from '@/shared/ui';

export interface LinesSectionProps extends FormItemProps {
  title: string;
  description?: string;
  keyboardHint?: string;
}

export function LinesSection({ title, description, keyboardHint, ...field }: LinesSectionProps) {
  const phone = useIsPhone();
  const phoneForm = usePhoneForm();
  const lines = <Form.Item validateStatus="" className="erp-lines__field" {...field} />;

  if (phoneForm) return lines;
  return (
    <DetailSection
      title={title}
      description={[description, !phone && keyboardHint].filter(Boolean).join(' ')}
    >
      {lines}
    </DetailSection>
  );
}
