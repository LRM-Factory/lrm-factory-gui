import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeftSidebarComponent } from '../left-sidebar/left-sidebar.component';
import { AboutComponent } from './about.component';
import { AboutRoutingModule } from './about-routing.module';
import { ActuatorService } from '../core/service/actuator.service';
import { elementHasClass, mockService } from '../../testing/utils/test.utils';
import { ActuatorInfo } from '../core/model/actuator/actuator-info';
import { of, throwError } from 'rxjs';
import { ActuatorHealth } from '../core/model/actuator/actuator-health';
import { LrmAppStatus } from '../core/model/actuator/lrm-app-status';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { By } from '@angular/platform-browser';
import { CommonModule, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ACTUATOR_HEALTH_ERROR_MSG,
  ACTUATOR_INFO_ERROR_MSG
} from '../core/message/message.constant';
import { ModalService } from '../shared/modals/modal.service';

describe('AboutComponent', () => {
  let component: AboutComponent;
  let fixture: ComponentFixture<AboutComponent>;
  let actuatorService: jasmine.SpyObj<ActuatorService>;
  let modalService: jasmine.SpyObj<ModalService>;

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

  let health: ActuatorHealth;

  beforeEach(() => {
    health = { status: LrmAppStatus.UP };
  });

  const createComponent = (
    info: ActuatorInfo,
    appHealth: ActuatorHealth,
    infoError?: HttpErrorResponse,
    healthError?: HttpErrorResponse
  ) => {
    TestBed.configureTestingModule({
      imports: [AboutRoutingModule, FaIconComponent, CommonModule, NgIf],
      declarations: [AboutComponent, LeftSidebarComponent],
      providers: [
        mockService(ActuatorService, 'ActuatorService', ['info', 'health']),
        mockService(ModalService, 'ModalService', ['error'])
      ]
    });
    actuatorService = TestBed.inject<ActuatorService>(
      ActuatorService
    ) as jasmine.SpyObj<ActuatorService>;
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;

    // Stub service responses or errors if provided
    actuatorService.info.and.returnValue(infoError ? throwError(() => infoError) : of(info));
    actuatorService.health.and.returnValue(
      healthError ? throwError(() => healthError) : of(appHealth)
    );

    fixture = TestBed.createComponent(AboutComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  };

  it('should create', () => {
    createComponent(response, health);
    expect(component).toBeTruthy();
  });

  describe('Test Display Health', () => {
    it('Should display health when health status is up', () => {
      // Given the status is UP
      expect(health.status).toEqual(LrmAppStatus.UP);

      // When creating the component
      createComponent(response, health);

      // Then it should display the up message in the health section
      const healthIcon = fixture.debugElement.query(By.css('#healthStatus fa-icon svg'));
      const healthDescription = fixture.debugElement.query(
        By.css('#healthStatus div.text-success')
      );
      expect(elementHasClass(healthIcon, 'fa-house-medical-circle-check')).toBeTrue();
      expect(healthDescription.nativeElement.innerText).toEqual('Up and running');
    });
    it('Should display health when health status is DOWN', () => {
      // Given the status is DOWN
      health.status = LrmAppStatus.DOWN;

      // When creating the component
      createComponent(response, health);

      // Then it should display the DOWN message in the health section
      const healthIcon = fixture.debugElement.query(By.css('#healthStatus fa-icon svg'));
      const healthDescription = fixture.debugElement.query(By.css('#healthStatus div.text-danger'));
      expect(elementHasClass(healthIcon, 'fa-triangle-exclamation')).toBeTrue();
      expect(healthDescription.nativeElement.innerText).toEqual('Down');
    });
    it('Should display health when health status is UNKNOWN', () => {
      // Given the status is UNKNOWN
      health.status = LrmAppStatus.UNKNOWN;

      // When creating the component
      createComponent(response, health);

      // Then it should display the UNKNOWN message in the health section
      const healthIcon = fixture.debugElement.query(By.css('#healthStatus fa-icon svg'));
      const healthDescription = fixture.debugElement.query(By.css('#healthStatus div.text-danger'));
      expect(elementHasClass(healthIcon, 'fa-triangle-exclamation')).toBeTrue();
      expect(healthDescription.nativeElement.innerText).toEqual('Could not get status');
    });
  });

  describe('Test errors', () => {
    it('Should handle error when getting info', () => {
      // Given the info request fails
      const infoError = new HttpErrorResponse({ error: { message: 'info failed' } });
      // When creating the component
      createComponent(response, health, infoError);

      // Then the handleError method should have been called with proper message and error
      expect(modalService.error).toHaveBeenCalledWith(ACTUATOR_INFO_ERROR_MSG, infoError);
    });
    it('Should handle error when getting health status', () => {
      // Given the health request fails
      const healthError = new HttpErrorResponse({ error: { message: 'health failed' } });
      // When creating the component
      createComponent(response, health, undefined, healthError);

      // Then the handleError method should have been called with proper message and error
      expect(modalService.error).toHaveBeenCalledWith(ACTUATOR_HEALTH_ERROR_MSG, healthError);
    });
  });
});
