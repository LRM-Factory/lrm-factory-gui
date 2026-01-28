import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectStatus } from '../model/status/project-status';
import { IStatusCheckerService } from '../../shared/components/status-checker/status-checker.service';
import { StatusChangeResult } from '../model/status/status-change-result';

@Injectable({ providedIn: 'root' })
export class ProjectStatusService implements IStatusCheckerService<ProjectStatus> {
  private url = '/api/rest/v1/status';

  constructor(private readonly httpClient: HttpClient) {}

  canRun(projectId: string, status: ProjectStatus): Observable<StatusChangeResult> {
    if (projectId !== status.projectId) {
      status.projectId = projectId;
    }
    const body: ProjectStatus = new ProjectStatus(status.stage, status.status);
    body.projectId = projectId;
    return this.httpClient.post<StatusChangeResult>(`${this.url}/check-next-is-authorized`, status);
  }
  getProjectHistory(projectId: string): Observable<ProjectStatus[]> {
    return this.httpClient.get<ProjectStatus[]>(`${this.url}/projects/${projectId}/history`);
  }
}
