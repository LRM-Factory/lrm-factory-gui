import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ConversionSettingsService } from '../../core/service/conversion-settings.service';
import { ConversionSettings } from '../../core/model/project/conversion-settings';
import { ConversionSettingsResolver } from './conversion-settings.resolver';

describe('Test ConversionSettingsResolver', () => {
  let activatedRoute: ActivatedRouteSnapshot;
  let conversionSettingsService: jasmine.SpyObj<ConversionSettingsService>;

  let conversionSettings: ConversionSettings;

  beforeEach(() => {
    conversionSettings = new ConversionSettings('conversionSettings1', 'ID1');
    activatedRoute = {
      params: {
        projectId: conversionSettings.projectId
      }
    } as unknown as ActivatedRouteSnapshot;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        mockService(ConversionSettingsService, 'ConversionSettingsService', ['getByProjectId'])
      ]
    });
    conversionSettingsService = TestBed.inject(
      ConversionSettingsService
    ) as jasmine.SpyObj<ConversionSettingsService>;
  });

  it('Should return null if no projectId in route params', () => {
    // Given params don't include any projectId value
    activatedRoute.params['projectId'] = undefined;

    // When calling the resolver
    const resolvedConversionSettings = runInInjectionContext(
      TestBed.inject(EnvironmentInjector),
      () => ConversionSettingsResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedConversionSettings).toBeNull();
  });
  it('Should return the project if identifier is defined', waitForAsync(() => {
    // Given params don't include any projectId value
    expect(activatedRoute.params['projectId']).toEqual('ID1');

    conversionSettingsService.getByProjectId.and.returnValue(of(conversionSettings));

    // When calling the resolver
    const resolvedConversionSettings = runInInjectionContext(
      TestBed.inject(EnvironmentInjector),
      () => ConversionSettingsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<ConversionSettings>;

    // Then we should have the conversion settings in an observable
    resolvedConversionSettings.subscribe(resolvedConversionSettings => {
      expect(resolvedConversionSettings).toBe(conversionSettings);
    });
  }));
});
