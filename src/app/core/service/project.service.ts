import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project } from '../model/project/project';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  url = '/api/rest/v1/projects';

  constructor(private readonly httpClient: HttpClient) {}

  get(projectId: string): Observable<Project | null> {
    return this.httpClient.get<Project | null>(`${this.url}/${projectId}`);
  }

  /**
   * Returns all projects
   */
  all(): Observable<Project[]> {
    return this.httpClient.get<Project[]>(`${this.url}`);
  }

  /**
   * Creates a new project
   * @param project the data source for the new project
   */
  create(project: Project): Observable<Project> {
    return this.httpClient.post<Project>(this.url, project);
  }

  /**
   * Saves a project
   * @param project the data source for the project to save
   */
  save(project: Project): Observable<Project> {
    return this.httpClient.put<Project>(this.url, project);
  }

  /**
   * Deletes a project
   * @param projectId the identifier of the project
   */
  delete(projectId: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.url}/${projectId}`);
  }
}
