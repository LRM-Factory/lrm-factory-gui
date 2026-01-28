import { ActivatedRouteSnapshot, ResolveFn, Route } from '@angular/router';
import { Observable } from 'rxjs';
import { inject } from '@angular/core';
import { StorageObject } from '../../core/model/storage/storage-object';
import { StorageObjectService } from '../../core/service/storage-object.service';
import { StorageObjectType } from '../../core/model/storage/storage-object-type';

export const StorageObjectsResolver: ResolveFn<StorageObject[]> = (
  route: ActivatedRouteSnapshot
): Observable<StorageObject[]> | StorageObject[] => {
  const projectId: string = route.params['projectId'];
  const type: StorageObjectType | undefined = extractStorageObjectType(route.routeConfig);

  if (!projectId || !type) {
    return [];
  }

  return inject(StorageObjectService).list(projectId, type);
};

const extractStorageObjectType = (routeConfig: Route | null): StorageObjectType | undefined =>
  routeConfig?.data ? routeConfig.data['storageObjectType'] : undefined;
