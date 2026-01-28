import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { ConversionSettings } from '../../core/model/project/conversion-settings';
import { ConversionSettingsService } from '../../core/service/conversion-settings.service';

export const ConversionSettingsResolver: ResolveFn<ConversionSettings | null> = (
  route: ActivatedRouteSnapshot
): Observable<ConversionSettings | null> | null => {
  const projectId: string = route.params['projectId'];

  if (!projectId) {
    return null;
  }
  return inject(ConversionSettingsService).getByProjectId(projectId);
};
