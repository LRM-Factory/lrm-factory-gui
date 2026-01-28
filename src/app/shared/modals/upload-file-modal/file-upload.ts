import { FileUploadStatus } from './file-upload-status';

export class FileUpload {
  constructor(
    public file: File,
    public status: FileUploadStatus = FileUploadStatus.IN_QUEUE,
    public progress?: number
  ) {}
}
