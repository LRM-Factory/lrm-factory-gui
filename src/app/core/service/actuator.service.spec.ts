import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActuatorService } from './actuator.service';
import { ActuatorInfo } from '../model/actuator/actuator-info';
import { ActuatorHealth } from '../model/actuator/actuator-health';
import { LrmAppStatus } from '../model/actuator/lrm-app-status';

describe('Test service: ActuatorService', () => {
  let actuatorService: ActuatorService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ActuatorService]
    });
    actuatorService = TestBed.inject(ActuatorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('actuator info', () => {
    it('Should return git information', () => {
      const response: ActuatorInfo = {
        git: {
          branch: 'main',
          commit: {
            id: 'ID',
            time: 'timed'
          }
        },
        build: {
          name: 'name',
          artifact: 'artefact',
          group: 'group',
          time: 'timed',
          version: 'version'
        }
      };

      // When
      actuatorService.info().subscribe(value => expect(value).toBe(response));

      // Then
      const req: TestRequest = httpMock.expectOne('/actuator/info');
      expect(req.request.method).toBe('GET');

      httpMock.verify();
    });
  });

  describe('get health information', () => {
    it('Should return health information', () => {
      const response: ActuatorHealth = { status: LrmAppStatus.UP };

      actuatorService.health().subscribe(value => expect(value).toBe(response));

      const req: TestRequest = httpMock.expectOne('/actuator/health');
      expect(req.request.method).toBe('GET');

      httpMock.verify();
    });
  });
});
