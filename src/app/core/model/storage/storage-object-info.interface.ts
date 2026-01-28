import { StorageObjectType } from './storage-object-type';

export interface IStorageObjectInfo {
  projectId: string;
  storageObjectType: StorageObjectType;
  objectName: string;
}
