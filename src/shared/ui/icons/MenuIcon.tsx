import { AppIcon } from './AppIcon';
import { iconNameFor } from './icons';

export function MenuIcon({ name }: { name: string | null | undefined }) {
  return <AppIcon name={iconNameFor(name)} />;
}
