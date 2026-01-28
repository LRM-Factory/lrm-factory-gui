import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsRoutingModule } from '../../projects-routing.module';
import { SharedModule } from '../../../shared/shared.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { AnalysisComponent } from './analysis.component';
import { Com3tService } from '../../../core/service/com3t.service';
import { mockService } from '../../../../testing/utils/test.utils';
import { Project } from '../../../core/model/project/project';
import { of, throwError } from 'rxjs';
import { ModalService } from '../../../shared/modals/modal.service';
import { ToastService } from '../../../shared/toast/toast.service';
import {
  RUN_MIGRATION_ERROR_MSG,
  TOAST_RUN_MIGRATION_STARTED_MSG
} from '../../../core/message/message.constant';
import { HttpErrorResponse } from '@angular/common/http';
import { AnalysisResultsComponent } from './analysis-results/analysis-results.component';
import { By } from '@angular/platform-browser';
import { StatusCheckerComponent } from '../../../shared/components/status-checker/status-checker.component';
import { StatusChecker } from '../../../shared/components/status-checker/status-checker';
import { StatusCheckerService } from '../../../shared/components/status-checker/status-checker.service';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { AnalysisUnresolvedResultComponent } from './analysis-unresolved-result/analysis-unresolved-result.component';
import { AnalysisUnmappedVariable } from '../../../core/model/analysis/analysis-unmapped-variable';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { AnalysisUnresolvedVariables } from '../../../core/model/analysis/analysis-unresolved-variables';
import { AnalysisUnknownVariable } from '../../../core/model/analysis/analysis-unknown-variable';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';

describe('Test Analysis Component', () => {
  let component: AnalysisComponent;
  let fixture: ComponentFixture<AnalysisComponent>;
  let com3tService: jasmine.SpyObj<Com3tService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let toastService: jasmine.SpyObj<ToastService>;

  let project: Project;

  let unresolvedVariables: AnalysisUnresolvedVariables;

  beforeEach(() => {
    project = new Project('abc');
    unresolvedVariables = new AnalysisUnresolvedVariables(
      [new AnalysisUnmappedVariable('codeUnmapped1', 'unmapped 1')],
      [new AnalysisUnknownVariable('codeUnmapped1')]
    );
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ProjectsRoutingModule,
        SharedModule,
        HttpClientTestingModule,
        RouterTestingModule,
        NavbarComponent,
        AnalysisResultsComponent,
        StatusCheckerComponent,
        FaIconComponent,
        NgbNavModule
      ],
      declarations: [AnalysisComponent, AnalysisUnresolvedResultComponent],
      providers: [
        mockService(Com3tService, 'Com3tService', [
          'runMigration',
          'getUnmappedVariables',
          'getStatistics'
        ]),
        mockService(ModalService, 'ModalService', ['error']),
        mockService(ToastService, 'ToastService', ['success']),
        {
          provide: StatusCheckerService,
          useValue: jasmine.createSpyObj('StatusCheckerService', ['canRun'])
        }
      ]
    });

    com3tService = TestBed.inject<Com3tService>(Com3tService) as jasmine.SpyObj<Com3tService>;
    com3tService.runMigration.and.returnValue(of(undefined));
    com3tService.getUnmappedVariables.and.returnValue(of(unresolvedVariables));
    com3tService.getStatistics.and.returnValue(of());

    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;

    fixture = TestBed.createComponent(AnalysisComponent);
    component = fixture.componentInstance;
    component.project = project;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  describe('Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
      expect(component.requestedStatus).toEqual(
        new ProjectStatus(ProjectStage.CONVERSION, StageStatus.IN_PROGRESS)
      );
    });
  });

  describe('Check if the migration can be performed', () => {
    it('should not run migration if status Change is not allowed', () => {
      // Given status change allowed is false
      component.statusChangeResult = {
        allowed: false,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      expect(component.canChangeStatus()).toBeFalsy();
    });
    it('should can run the migration if status Change is allowed', () => {
      // Given status change allowed is false
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      expect(component.canChangeStatus()).toBeTruthy();
    });
  });

  describe('Check if the migration run works', () => {
    it('should run migration if the project is defined', () => {
      component.runMigration();
      expect(com3tService.runMigration).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_RUN_MIGRATION_STARTED_MSG);
    });
    it('should not run analysis if the project is undefined', () => {
      component.project = undefined;
      component.runMigration();

      expect(toastService.success).toHaveBeenCalledTimes(0);
      expect(modalService.error).toHaveBeenCalledTimes(0);
      expect(com3tService.runMigration).toHaveBeenCalledTimes(0);
    });
    it('should show the error modal if migration fails', () => {
      const error = { message: 'Migration error' } as HttpErrorResponse;
      com3tService.runMigration.and.returnValue(throwError(() => error));

      component.runMigration();

      expect(toastService.success).toHaveBeenCalledTimes(0);
      expect(modalService.error).toHaveBeenCalledOnceWith(RUN_MIGRATION_ERROR_MSG, error);
    });
  });
  describe('Status change', () => {
    it('should update the status', () => {
      // Given
      expect(component.statusChangeResult).toBeUndefined();
      const newStatusChange: StatusChecker = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.IN_PROGRESS),
        requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE)
      };

      // When the statusCheckerComponent emits a new value
      fixture.debugElement
        .queryAll(By.directive(StatusCheckerComponent))
        .forEach(d => d.componentInstance.resultChange.emit(newStatusChange));

      // Then it should update the value
      expect(component.statusChangeResult).toEqual(newStatusChange);
    });
  });
});
