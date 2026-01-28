import { StorageObject } from '../model/storage/storage-object';
import { findFirst } from './collection.utils';
import { HttpProgressEvent } from '@angular/common/http';
import { IStorageObjectInfo } from '../model/storage/storage-object-info.interface';
import { StorageObjectType } from '../model/storage/storage-object-type';

/**
 * Finds the fist storage object that matches the given name
 * If no storage object found, returns undefined
 *
 * @param storageObjects the array of storage objects to search
 * @param objectName the name of the storage object
 */
export const findStorageObject = (
  storageObjects?: StorageObject[],
  objectName?: string
): StorageObject | undefined =>
  findFirst(
    storageObjects,
    (storageObject: StorageObject) => !!objectName && storageObject?.objectName === objectName
  );

export const calculateUploadProgress = (event: HttpProgressEvent): number =>
  event.total ? Math.round((100 * event.loaded) / event.total) : 0;

export const buildMapperToStorageInfo =
  (
    projectId: string,
    storageObjectType: StorageObjectType
  ): ((object: StorageObject) => IStorageObjectInfo) =>
  (object: StorageObject): IStorageObjectInfo => ({
    projectId,
    storageObjectType,
    objectName: object.fileName
  });

export const generateDownloadFileName = (prefix: string, extension = 'zip'): string => {
  const date = new Date();
  const formattedDate = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}_${date.getHours()}-${date.getMinutes()}-${date.getSeconds()}`;
  return `${prefix}_${formattedDate}.${extension}`;
};
