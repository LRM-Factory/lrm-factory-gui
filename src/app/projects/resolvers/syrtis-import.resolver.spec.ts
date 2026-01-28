import { TestBed } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { Observable, of, throwError } from 'rxjs';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { ActivatedRouteSnapshot, MaybeAsync, RouterStateSnapshot } from '@angular/router';
import { SyrtisImportResolver } from './syrtis-import.resolver';
import { ToastService } from '../../shared/toast/toast.service';
import { TOAST_SYRTIS_CHECK_ERROR_MSG } from '../../core/message/message.constant';
import { SyrtisService } from '../../core/service/syrtis.service';

describe('Test SyrtisImportResolver', () => {
  let syrtisService: jasmine.SpyObj<SyrtisService>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        mockService(SyrtisService, 'SyrtisService', ['isSyrtisAvailable']),
        mockService(ToastService, 'ToastService', ['error'])
      ]
    });
    syrtisService = TestBed.inject(SyrtisService) as jasmine.SpyObj<SyrtisService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  [true, false].forEach(value =>
    it(`should return ${value}`, () => {
      // Given service returns true or false
      syrtisService.isSyrtisAvailable.and.returnValue(of(value));

      // When calling the resolver
      const isAvailable: Observable<boolean> = runInInjectionContext(
        TestBed.inject(EnvironmentInjector),
        () =>
          SyrtisImportResolver({} as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      ) as Observable<boolean>;

      isAvailable.subscribe(isAvailable => {
        // Then it should have same value
        expect(isAvailable).toEqual(value);
      });
    })
  );

  it('should return false if service call crashes', () => {
    // Given service throws
    syrtisService.isSyrtisAvailable.and.returnValue(
      throwError(() => 'Test isSyrtisAvailable error')
    );
    spyOn(console, 'error');
    // When calling the resolver
    const isAvailable: MaybeAsync<boolean> = runInInjectionContext(
      TestBed.inject(EnvironmentInjector),
      () => SyrtisImportResolver({} as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    ) as Observable<boolean>;

    isAvailable.subscribe(isAvailable => {
      // Then it should have same value
      expect(isAvailable).toBeFalse();
      expect(toastService.error).toHaveBeenCalledOnceWith(TOAST_SYRTIS_CHECK_ERROR_MSG);
      expect(console.error).toHaveBeenCalledOnceWith('Test isSyrtisAvailable error');
    });
  });
});
