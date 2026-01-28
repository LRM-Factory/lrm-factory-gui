import { StorageObject } from '../../app/core/model/storage/storage-object';
export const generateStorageObjects: (number?: number) => StorageObject[] = (
  total: number = Math.max(Math.ceil(Math.random() * 50), 30)
) =>
  Array.from(Array(total).keys()).reduce((memo: StorageObject[], i: number) => {
    memo.push(
      new StorageObject(`/sources/object-name-${i}`, Math.random() * 4096, `object-name-${i}`)
    );

    return memo;
  }, []);
