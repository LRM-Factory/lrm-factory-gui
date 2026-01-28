import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { mockService } from '../../../testing/utils/test.utils';
import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Project } from '../../core/model/project/project';
import { Observable, of } from 'rxjs';
import { StorageObjectService } from '../../core/service/storage-object.service';
import { StorageObjectType } from '../../core/model/storage/storage-object-type';
import { StorageObjectsResolver } from './storage-objects.resolver';
import { StorageObject } from '../../core/model/storage/storage-object';

describe('Test StorageObjectsResolver', () => {
  let activatedRoute: ActivatedRouteSnapshot;
  let storageService: jasmine.SpyObj<StorageObjectService>;

  let project: Project;
  let storageObject1: StorageObject;
  let storageObject2: StorageObject;
  let storageObjects: StorageObject[];

  beforeEach(() => {
    project = new Project('project1', 'Project 1');
    activatedRoute = {
      params: {
        projectId: project.identifier
      },
      routeConfig: {
        data: {
          storageObjectType: StorageObjectType.SOURCES
        }
      }
    } as unknown as ActivatedRouteSnapshot;
    storageObject1 = new StorageObject('obj1', 12, 'obj1');
    storageObject2 = new StorageObject('obj2', 13, 'obj1');
    storageObjects = [storageObject1, storageObject2];
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [mockService(StorageObjectService, 'StorageObjectService', ['list'])]
    });
    storageService = TestBed.inject(StorageObjectService) as jasmine.SpyObj<StorageObjectService>;
  });
  const checkRouteConfig = (expected?: StorageObjectType) => {
    if (activatedRoute.routeConfig?.data) {
      expect(activatedRoute.routeConfig.data['storageObjectType']).toEqual(expected);
    } else {
      fail();
    }
  };
  const setRouteConfig = (value?: StorageObjectType): void => {
    if (activatedRoute.routeConfig?.data) {
      activatedRoute.routeConfig.data['storageObjectType'] = value;
    } else {
      fail();
    }
  };

  it('Should return an empty array if no projectId in route params', () => {
    // Given params don't include any projectId value
    activatedRoute.params['projectId'] = undefined;
    checkRouteConfig(StorageObjectType.SOURCES);

    // When calling the resolver
    const resolvedStorageObjects = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      StorageObjectsResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedStorageObjects).toEqual([]);
    expect(storageService.list).not.toHaveBeenCalled();
  });

  it('Should return an empty array if no StorageObjectType in route config', () => {
    // Given params don't include any projectId value
    activatedRoute.params['projectId'] = 'projectId';
    setRouteConfig(undefined);

    // When calling the resolver
    const resolvedStorageObjects = runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      StorageObjectsResolver(activatedRoute, {} as RouterStateSnapshot)
    );

    expect(resolvedStorageObjects).toEqual([]);
    expect(storageService.list).not.toHaveBeenCalled();
  });
  it('Should return the objects if identifier and storageObjectType are defined', waitForAsync(() => {
    // Given route includes projectId value and StorageObjectType
    expect(activatedRoute.params['projectId']).toEqual('project1');
    setRouteConfig(StorageObjectType.CONFIGURATION_OUTCOMING);

    storageService.list.and.returnValue(of(storageObjects));

    // When calling the resolver
    const resolvedStorageObjectsObs: Observable<StorageObject[]> = runInInjectionContext(
      TestBed.inject(EnvironmentInjector),
      () => StorageObjectsResolver(activatedRoute, {} as RouterStateSnapshot)
    ) as Observable<StorageObject[]>;

    // Then we should have the project in an observable
    resolvedStorageObjectsObs.subscribe(resolvedValue => {
      expect(resolvedValue).toEqual(storageObjects);
    });
    expect(storageService.list).toHaveBeenCalledWith(
      'project1',
      StorageObjectType.CONFIGURATION_OUTCOMING
    );
  }));
});
