import { StorageObject } from '../../../../core/model/storage/storage-object';
import { noop } from 'rxjs';

export class ObjectsDownload {
  constructor(
    public files: StorageObject[] = [],
    public onComplete: () => void = noop
  ) {}
}
