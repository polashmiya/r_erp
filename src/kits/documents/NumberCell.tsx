import { InputNumber, type InputNumberProps } from 'antd';
import type { ComponentRef, Ref } from 'react';

export type NumberCellRef = ComponentRef<typeof InputNumber>;

export function NumberCell(props: InputNumberProps<number> & { ref?: Ref<NumberCellRef> }) {
  return (
    <InputNumber<number>
      min={0}
      controls={false}
      keyboard={false}
      className="erp-number"
      {...props}
    />
  );
}
