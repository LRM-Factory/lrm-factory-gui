import { StorageObjectUrl } from './storage-object-url';
describe('Test domain: Storage Object Url', () => {
  it('Getter and Setter', () => {
    const storageObjectUrl = new StorageObjectUrl('http://localhost');
    expect(storageObjectUrl.url).toEqual('http://localhost');
  });
});
