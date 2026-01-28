import {
  buildMapperToStorageInfo,
  calculateUploadProgress,
  findStorageObject,
  generateDownloadFileName
} from './file.utils';
import { StorageObject } from '../model/storage/storage-object';
import { HttpEventType, HttpUploadProgressEvent } from '@angular/common/http';
import { StorageObjectType } from '../model/storage/storage-object-type';

describe('Test findStorageObject', () => {
  let storageObject1: StorageObject;
  let storageObject2: StorageObject;
  let storageObject3: StorageObject;
  let storageObjects: StorageObject[];
  beforeEach(() => {
    storageObject1 = new StorageObject('stobj1', 1233, 'stobj1');
    storageObject2 = new StorageObject('stobj2', 1233, 'stobj1');
    storageObject3 = new StorageObject('stobj3', 1233, 'stobj1');
    storageObjects = [storageObject1, storageObject2, storageObject3];
  });
  it('should find storage object', () => {
    expect(findStorageObject(storageObjects, 'stobj1')).toEqual(storageObject1);
    expect(findStorageObject(storageObjects, 'stobj2')).toEqual(storageObject2);
    expect(findStorageObject(storageObjects, 'stobj3')).toEqual(storageObject3);
  });
  it('should return undefined if no storage object matched', () => {
    expect(findStorageObject(storageObjects, 'abc')).toEqual(undefined);
  });
  it('should handle empty values', () => {
    expect(findStorageObject(undefined, undefined)).toBeUndefined();
    expect(findStorageObject(undefined, 'abc')).toBeUndefined();
    expect(findStorageObject([], 'abc')).toBeUndefined();
    expect(findStorageObject(storageObjects, undefined)).toBeUndefined();
    expect(findStorageObject(storageObjects, '')).toBeUndefined();
  });
});

describe('Test calculateUploadProgress', () => {
  it('Should return the current progress from the event', () => {
    const event = {
      type: HttpEventType.UploadProgress,
      loaded: 87,
      total: 100
    } as HttpUploadProgressEvent;
    expect(calculateUploadProgress(event)).toEqual(87);
  });
  it('Should round', () => {
    const event = {
      type: HttpEventType.UploadProgress,
      loaded: 20,
      total: 30
    } as HttpUploadProgressEvent;
    expect(calculateUploadProgress(event)).toEqual(67);
  });
});

describe('Test generateDownloadFileName', () => {
  beforeEach(() => {
    jasmine.clock().install();
    // Ô temps ! suspends ton vol
    jasmine.clock().mockDate(new Date('2024-05-18T14:47:52'));
  });

  afterEach(jasmine.clock().uninstall);

  it('should generate a file name with the given prefix and extension', () => {
    const fileName: string = generateDownloadFileName('fileName', 'txt');
    expect(fileName).toEqual('fileName_2024-5-18_14-47-52.txt');
  });

  it('should use "zip" as the default extension', () => {
    const fileName: string = generateDownloadFileName('fileName');
    expect(fileName).toEqual('fileName_2024-5-18_14-47-52.zip');
  });
});

class IStorageObjectInfo {}

describe('Test buildMapperToStorageInfo', () => {
  it('should return a function that maps a StorageObject to an IStorageObjectInfo', () => {
    const projectId = 'projectId';
    const storageObjectType = StorageObjectType.RESULTS;
    const objectName = 'return/abc/testObjectName.txt';

    const mapper = buildMapperToStorageInfo(projectId, storageObjectType);

    const storageObject: StorageObject = new StorageObject(objectName, 333, 'testObjectName.txt');
    const expectedStorageObjectInfo: IStorageObjectInfo = {
      projectId,
      storageObjectType,
      objectName: 'testObjectName.txt'
    };

    expect(mapper(storageObject) as IStorageObjectInfo).toEqual(expectedStorageObjectInfo);
  });
});
