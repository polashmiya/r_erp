import type { CSSProperties, ReactNode } from 'react';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export function TreeLabel({
  depth,
  strong = false,
  isOpen,
  onToggle,
  children,
}: {
  depth: number;
  strong?: boolean;
  isOpen?: boolean;
  onToggle?: () => void;
  children: ReactNode;
}) {
  const props = {
    className: strong ? 'erp-tree is-strong' : 'erp-tree',
    style: { '--erp-depth': depth } as CSSProperties,
  };
  if (!onToggle) return <span {...props}>{children}</span>;
  return (
    <button type="button" {...props} aria-expanded={isOpen} onClick={onToggle}>
      <AppIcon name={isOpen ? 'down' : 'right'} />
      {children}
    </button>
  );
}
