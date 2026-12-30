import type { CSSProperties } from 'react';
import { AppIcon } from '@/shared/ui';
import type { ChartNode } from '../types';

export function ChartName({
  node,
  isOpen,
  onToggle,
}: {
  node: ChartNode;
  isOpen?: boolean;
  onToggle?: () => void;
}) {
  const style = { '--erp-depth': node.parents.length } as CSSProperties;
  const className = `erp-tree is-${node.type}`;
  if (!onToggle || !node.items.length)
    return (
      <span className={className} style={style}>
        {node.name}
      </span>
    );
  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      <AppIcon name={isOpen ? 'down' : 'right'} />
      {node.name}
    </button>
  );
}
