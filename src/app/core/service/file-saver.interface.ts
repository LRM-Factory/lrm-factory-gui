import { InjectionToken } from '@angular/core';

export interface IFileSaver {
  saveAs(blob: Blob | string | undefined, fileName: string): void;
}

export const FileSaver: InjectionToken<IFileSaver> = new InjectionToken<IFileSaver>('FileSaver');
