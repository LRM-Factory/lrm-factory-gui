import { FileUpload } from './file-upload';
import { FileUploadStatus } from './file-upload-status';

describe('FileUpload', () => {
  it('should create an instance', () => {
    const file = new File([''], 'filename');
    const fileUpload = new FileUpload(file);
    expect(fileUpload).toBeTruthy();
    expect(fileUpload.file).toBe(file);
    expect(fileUpload.status).toBe(FileUploadStatus.IN_QUEUE);
    expect(fileUpload.progress).toBeUndefined();
  });

  it('should accept progress in constructor', () => {
    const file = new File([''], 'filename');
    const progress = 50;
    const fileUpload = new FileUpload(file, FileUploadStatus.IN_QUEUE, progress);
    expect(fileUpload.progress).toBe(progress);
  });
});
