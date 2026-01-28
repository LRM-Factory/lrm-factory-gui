import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { SyrtisImportReport } from '../../projects/conversion/syrtis-report/syrtis-import-report';

@Injectable({ providedIn: 'root' })
export class SyrtisService {
  url = '/api/rest/v1';

  constructor(private readonly httpClient: HttpClient) {}

  isSyrtisAvailable(): Observable<boolean> {
    return this.httpClient.get<boolean>(`${this.url}/syrtis/availability`);
  }

  getSyrtisImport(projectId: string): Observable<SyrtisImportReport | null | undefined> {
    return this.httpClient
      .get<SyrtisImportReport | null>(`${this.url}/projects/${projectId}/syrtis-import-report`)
      .pipe(
        catchError(err => {
          console.error(err);
          return of(undefined);
        })
      );
  }

  runSyrtisImport(projectId: string): Observable<string> {
    return this.httpClient.post(
      `${this.url}/projects/${projectId}/action/start-syrtis-import`,
      {},
      {
        responseType: 'text'
      }
    );
  }
}
