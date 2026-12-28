import { Form } from 'antd';
import { useEffect } from 'react';
import type { LookupItem } from './OptionSelect';

export function useOnlyOption(name: string, items?: LookupItem[]) {
  const form = Form.useFormInstance();
  const value = Form.useWatch(name, form);
  const only = items?.length === 1 ? items[0]!.value : undefined;

  useEffect(() => {
    if (!value && only) form.setFieldValue(name, only);
  }, [value, only, name, form]);
}
