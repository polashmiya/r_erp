import { describe, expect, it } from 'vitest';
import { activityChanges } from './changes';

describe('activityChanges', () => {
  it('pairs the old and new value of every field', () => {
    expect(activityChanges('{"Name":"Tea","Rate":5}', '{"Name":"Green tea","Tags":["a"]}')).toEqual(
      [
        { field: 'Name', before: 'Tea', after: 'Green tea' },
        { field: 'Rate', before: '5', after: '' },
        { field: 'Tags', before: '', after: '["a"]' },
      ],
    );
  });

  it('keeps plain text as one change', () => {
    expect(activityChanges('Old name', 'New name')).toEqual([
      { field: '', before: 'Old name', after: 'New name' },
    ]);
  });

  it('has nothing to show when the log holds no values', () => {
    expect(activityChanges(null, null)).toEqual([]);
  });
});
