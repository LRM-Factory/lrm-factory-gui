import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ActuatorInfo } from '../model/actuator/actuator-info';
import { ActuatorHealth } from '../model/actuator/actuator-health';

@Injectable({ providedIn: 'root' })
export class ActuatorService {
  url = '/actuator';

  constructor(private readonly httpClient: HttpClient) {}

  info(): Observable<ActuatorInfo> {
    return this.httpClient.get<ActuatorInfo>(`${this.url}/info`, {});
  }

  health(): Observable<ActuatorHealth> {
    return this.httpClient.get<ActuatorHealth>(`${this.url}/health`);
  }
}
