import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConversionSettings } from '../model/project/conversion-settings';

@Injectable({ providedIn: 'root' })
export class ConversionSettingsService {
  url = '/api/rest/v1';

  constructor(private readonly httpClient: HttpClient) {}

  getByProjectId(projectId: string): Observable<ConversionSettings | null> {
    return this.httpClient.get<ConversionSettings | null>(
      `${this.url}/projects/${projectId}/conversion-settings`
    );
  }

  /**
   * Creates a new project
   * @param analysisConfiguration the data source for the new project
   */
  create(analysisConfiguration: ConversionSettings): Observable<ConversionSettings> {
    return this.httpClient.post<ConversionSettings>(
      `${this.url}/conversion-settings`,
      analysisConfiguration
    );
  }

  /**
   * Saves a analysis configuration
   * @param analysisConfiguration the data source for the project to save
   */
  save(analysisConfiguration: ConversionSettings): Observable<ConversionSettings> {
    return this.httpClient.put<ConversionSettings>(
      `${this.url}/conversion-settings`,
      analysisConfiguration
    );
  }
}
