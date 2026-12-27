export interface ActivityChange {
  field: string;
  before: string;
  after: string;
}

function parse(value: string | null): Record<string, unknown> {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    return { '': value };
  }
  return { '': value };
}

const text = (value: unknown) => {
  if (value === null || value === undefined) return '';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

export function activityChanges(
  oldValue: string | null,
  newValue: string | null,
): ActivityChange[] {
  const before = parse(oldValue);
  const after = parse(newValue);
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].map((field) => ({
    field,
    before: text(before[field]),
    after: text(after[field]),
  }));
}
