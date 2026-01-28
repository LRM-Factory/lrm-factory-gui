import { HttpErrorResponse } from '@angular/common/http';
import { extractErrorMsg } from './http.utils';

describe('Test extractErrorMsg function', () => {
  it('should return the error message', () => {
    const error: HttpErrorResponse = new HttpErrorResponse({
      error: 'Test error',
      url: 'abc/def',
      status: 403,
      statusText: 'Access denied'
    });
    expect(error.message).toEqual('Http failure response for abc/def: 403 Access denied');

    const errorMessage = extractErrorMsg(error);

    expect(errorMessage).toEqual(error.message);
  });
  it('should return the message if error is an Error', () => {
    const error: Error = { message: 'TestError' } as Error;
    expect(extractErrorMsg(error)).toEqual('TestError');
  });
  it('should return the message if error is a string', () => {
    const error = 'My string error';
    expect(extractErrorMsg(error)).toEqual('My string error');
  });
  it('should return empty messages', () => {
    expect(extractErrorMsg(undefined)).toBeUndefined();
    expect(extractErrorMsg('')).toEqual('');
  });
});
