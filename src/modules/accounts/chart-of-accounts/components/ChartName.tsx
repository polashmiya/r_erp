import { TreeLabel } from '@/shared/ui';
import type { ChartNode } from '../types';

export const ChartName = ({
  node,
  isOpen,
  onToggle,
}: {
  node: ChartNode;
  isOpen?: boolean;
  onToggle?: () => void;
}) => (
  <TreeLabel
    depth={node.parents.length}
    strong={node.type === 'group' || node.type === 'class'}
    isOpen={isOpen}
    onToggle={node.items.length ? onToggle : undefined}
  >
    {node.name}
  </TreeLabel>
);
