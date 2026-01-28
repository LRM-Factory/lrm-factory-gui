import { Injectable } from '@angular/core';
import { IFileSaver } from './file-saver.interface';
import { saveAs } from 'file-saver';

/**
 * File saver implementation, for file downloads, using the file-saver dependency
 */
@Injectable()
export class FileSaverService implements IFileSaver {
  saveAs(blob: Blob | string | undefined, fileName: string): void {
    if (blob) {
      return saveAs(blob, fileName);
    }
  }
}
