import { StorageObject } from './storage-object';
describe('Test domain: Storage Object', () => {
  it('Getter and Setter', () => {
    const storageObject = new StorageObject('test/sources.fil.pdf', 1024, 'sources.fil.pdf', 'v1');
    expect(storageObject.objectName).toEqual('test/sources.fil.pdf');
    expect(storageObject.size).toEqual(1024);
    expect(storageObject.fileName).toEqual('sources.fil.pdf');
    expect(storageObject.versionId).toEqual('v1');
  });
});
