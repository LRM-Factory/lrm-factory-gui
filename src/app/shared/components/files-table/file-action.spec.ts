import { FileAction } from './file-action';
import { FileActionType } from './file-action-type';
import { StorageObject } from '../../../core/model/storage/storage-object';

describe('FileAction test', () => {
  it('Should set action type', () => {
    const fileAction = new FileAction(FileActionType.DELETE);
    expect(fileAction.type).toEqual(FileActionType.DELETE);
    expect(fileAction.data).toBeUndefined();
  });
  it('Should set data', () => {
    const storageObj = new StorageObject('test1', 1432, 'test1');
    const fileAction = new FileAction(FileActionType.DELETE, storageObj);
    expect(fileAction.type).toEqual(FileActionType.DELETE);
    expect(fileAction.data).toEqual(storageObj);
  });
});
