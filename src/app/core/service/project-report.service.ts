import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FileSaver, IFileSaver } from './file-saver.interface';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { StorageObjectUrl } from '../model/storage/storage-object-url';

@Injectable()
export class ProjectReportService {
  url = '/api/rest/v1/projects';

  constructor(
    private readonly httpClient: HttpClient,
    @Inject(FileSaver) private readonly fileSaver: IFileSaver
  ) {}

  generateReport(projectId: string, fileName: string): Observable<StorageObjectUrl> {
    return this.httpClient
      .get<StorageObjectUrl>(`${this.url}/${projectId}/report/urls`)
      .pipe(tap((storageUrl: StorageObjectUrl) => this.fileSaver.saveAs(storageUrl.url, fileName)));
  }
}
