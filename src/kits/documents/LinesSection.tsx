import { Form, type FormItemProps } from 'antd';
import { useIsPhone } from '@/shared/hooks';
import { DetailSection, useFormChecks, usePhoneForm } from '@/shared/ui';

export interface LinesSectionProps extends FormItemProps {
  title: string;
  description?: string;
  keyboardHint?: string;
}

export function LinesSection({
  title,
  description,
  keyboardHint,
  dependencies,
  ...field
}: LinesSectionProps) {
  const phone = useIsPhone();
  const phoneForm = usePhoneForm();
  const checksLive = useFormChecks();
  const lines = (
    <Form.Item
      validateStatus=""
      className="erp-lines__field"
      dependencies={checksLive ? dependencies : undefined}
      {...field}
    />
  );

  if (phoneForm)
    return (
      <>
        <h3 className="erp-joined__title">{title}</h3>
        {lines}
      </>
    );
  return (
    <DetailSection
      title={title}
      description={[description, !phone && keyboardHint].filter(Boolean).join(' ')}
    >
      {lines}
    </DetailSection>
  );
}
