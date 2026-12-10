import { describe, expect, it } from 'vitest';
import { ApiError, toApiError } from './errors';
import { unwrap } from './unwrap';

describe('unwrap', () => {
  it('returns data from a lower-case envelope', () => {
    expect(unwrap({ success: true, message: '', data: { Id: 1 } })).toEqual({ Id: 1 });
  });

  it('returns data from a PascalCase envelope', () => {
    expect(unwrap({ Success: true, Message: '', Data: [1, 2] })).toEqual([1, 2]);
  });

  it('returns a raw array unchanged', () => {
    expect(unwrap([{ Value: 1, Label: 'Gold' }])).toEqual([{ Value: 1, Label: 'Gold' }]);
  });

  it('throws the server message and field on success:false', () => {
    const run = () =>
      unwrap({
        success: false,
        message: 'Wrong Username or Password.',
        data: { ErrorField: 'UserLoginId' },
      });
    expect(run).toThrow(ApiError);
    try {
      run();
    } catch (error) {
      expect((error as ApiError).message).toBe('Wrong Username or Password.');
      expect((error as ApiError).field).toBe('UserLoginId');
    }
  });

  it('reads PascalCase failure messages', () => {
    expect(() =>
      unwrap({ Success: false, Message: 'Code expired', Data: { Restart: true } }),
    ).toThrow('Code expired');
  });
});

describe('toApiError', () => {
  it('keeps an ApiError as it is', () => {
    const error = new ApiError('x', 400);
    expect(toApiError(error)).toBe(error);
  });

  it('turns an unknown error into status 0', () => {
    expect(toApiError(new Error('offline')).status).toBe(0);
  });
});
