import { HttpErrorResponse } from '@angular/common/http';

export const extractErrorMsg = (err?: Error | HttpErrorResponse | string): string | undefined => {
  if (!err || typeof err === 'string') {
    return err;
  }
  return err.message;
};
