import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { GraphDBRepository } from '../model/graphdb/graphdb-repository';

@Injectable({ providedIn: 'root' })
export class GraphDBService {
  url = '/api/rest/v1';

  constructor(private readonly httpClient: HttpClient) {}

  getGraphDBRepositories(): Observable<GraphDBRepository[]> {
    return this.httpClient.get<GraphDBRepository[]>(`${this.url}/graphdb/repositories`).pipe(
      catchError(err => {
        console.error(err);
        return of([]);
      })
    );
  }

  runGraphDBImport(
    projectId: string,
    repositoryId: string,
    clearRepository = false
  ): Observable<string> {
    return this.httpClient
      .post(
        `${this.url}/graphdb/import-migration-results`,
        {
          projectId: projectId,
          repositoryId: repositoryId,
          clearRepository: clearRepository
        },
        {
          responseType: 'text'
        }
      )
      .pipe(
        catchError(err => {
          throw err;
        })
      );
  }
}
