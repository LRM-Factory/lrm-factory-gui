import { ResolveFn } from '@angular/router';
import { catchError, Observable, of } from 'rxjs';
import { inject } from '@angular/core';
import { ToastService } from '../../shared/toast/toast.service';
import { TOAST_SYRTIS_CHECK_ERROR_MSG } from '../../core/message/message.constant';
import { SyrtisService } from '../../core/service/syrtis.service';

export const SyrtisImportResolver: ResolveFn<boolean> = (): Observable<boolean> => {
  const toastService: ToastService = inject(ToastService);
  return inject(SyrtisService)
    .isSyrtisAvailable()
    .pipe(
      catchError(e => {
        toastService.error(TOAST_SYRTIS_CHECK_ERROR_MSG);
        console.error(e);
        // Provide false as a value so the page will continue loading
        return of(false);
      })
    );
};
