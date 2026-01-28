export class StorageObject {
  constructor(
    public objectName: string,
    public size: number,
    public fileName: string,
    public versionId?: string
  ) {}
}
