import { fireEvent, render, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Dropzone, ImageDrop } from './upload';

const file = (name: string) => new File(['demo'], name, { type: 'image/png' });

function pick(files: File[], multiple?: boolean) {
  const onChange = vi.fn();
  const value = [{ uid: 'old', name: 'old.png' }];
  const { container } = render(<Dropzone value={value} onChange={onChange} multiple={multiple} />);
  fireEvent.change(container.querySelector('input[type=file]')!, { target: { files } });
  return onChange;
}

const namesOf = (onChange: ReturnType<typeof pick>) =>
  onChange.mock.calls.map(([files]) => files.map((item: { name: string }) => item.name));

it('reports files picked together once', async () => {
  const onChange = pick([file('a.png'), file('b.png'), file('c.png')]);
  await waitFor(() => expect(onChange).toHaveBeenCalled());
  expect(namesOf(onChange)).toEqual([['old.png', 'a.png', 'b.png', 'c.png']]);
});

it('replaces the file when only one is allowed', async () => {
  const onChange = pick([file('new.png')], false);
  await waitFor(() => expect(onChange).toHaveBeenCalled());
  expect(namesOf(onChange)).toEqual([['new.png']]);
});

it('shows the empty box when the saved image is missing', () => {
  const { container } = render(<ImageDrop value={[{ uid: 'a', name: 'a', url: '/gone.png' }]} />);
  fireEvent.error(container.querySelector('img')!);
  expect(container.querySelector('img')).toBeNull();
  expect(container.querySelector('.erp-imagedrop__empty')).not.toBeNull();
});
