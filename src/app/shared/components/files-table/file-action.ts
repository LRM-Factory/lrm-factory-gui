import { FileActionType } from './file-action-type';
import { StorageObject } from '../../../core/model/storage/storage-object';

export class FileAction<T = StorageObject> {
  constructor(
    public type: FileActionType,
    public data?: T
  ) {}
}
