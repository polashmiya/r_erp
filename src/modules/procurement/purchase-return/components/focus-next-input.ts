import type { KeyboardEvent } from 'react';

export function focusNextInput(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'Enter' || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const inputs = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input:enabled')];
  inputs[inputs.indexOf(event.target as HTMLInputElement) + 1]?.select();
}
