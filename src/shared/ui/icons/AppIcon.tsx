import { HugeiconsIcon } from '@hugeicons/react';
import { filledIcons, icons, type IconName } from './icons';

export interface AppIconProps {
  name: IconName;
  spin?: boolean;
  className?: string;
}

export function AppIcon({ name, spin = false, className }: AppIconProps) {
  const classes = [
    'anticon',
    'app-icon',
    spin && 'is-spin',
    filledIcons.has(name) && 'is-filled',
    className,
  ];
  return (
    <span role="img" aria-hidden="true" className={classes.filter(Boolean).join(' ')}>
      <HugeiconsIcon icon={icons[name]} size="1em" strokeWidth={1.8} />
    </span>
  );
}
