import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalysisResultsComponent } from './analysis-results.component';
import { mockService } from '../../../../../testing/utils/test.utils';
import { Project } from '../../../../core/model/project/project';
import { of } from 'rxjs';
import { AnalysisStatistics } from '../../../../core/model/analysis/analysis-statistics';
import { StatusCheckerComponent } from '../../../../shared/components/status-checker/status-checker.component';
import {
  IStatusCheckerService,
  StatusCheckerService
} from '../../../../shared/components/status-checker/status-checker.service';
import { StatusChecker } from '../../../../shared/components/status-checker/status-checker';
import { By } from '@angular/platform-browser';
import { ProjectStage } from '../../../../core/model/status/project-stage';
import { StageStatus } from '../../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../../core/model/status/project-status';
import { Com3tService } from '../../../../core/service/com3t.service';

describe('AnalysisResultsComponent', () => {
  let component: AnalysisResultsComponent;
  let fixture: ComponentFixture<AnalysisResultsComponent>;

  let com3tService: jasmine.SpyObj<Com3tService>;
  let statusCheckerService: jasmine.SpyObj<IStatusCheckerService>;

  let statusResponse: StatusChecker;
  let statistics: AnalysisStatistics;

  beforeEach(() => {
    statusResponse = {
      allowed: true,
      initialStatus: new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS),
      requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.IN_PROGRESS)
    };
    statistics = new AnalysisStatistics([], [], []);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnalysisResultsComponent, StatusCheckerComponent],
      providers: [
        mockService(Com3tService, 'Com3tService', ['getStatistics']),
        {
          provide: StatusCheckerService,
          useValue: jasmine.createSpyObj('StatusCheckerService', ['canRun'])
        }
      ]
    }).compileComponents();

    com3tService = TestBed.inject(Com3tService) as jasmine.SpyObj<Com3tService>;
    statusCheckerService = TestBed.inject(
      StatusCheckerService
    ) as jasmine.SpyObj<IStatusCheckerService>;
    statusCheckerService.canRun.and.returnValue(of(statusResponse));

    com3tService.getStatistics.and.returnValue(of(statistics));

    fixture = TestBed.createComponent(AnalysisResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.requestedStatus).toEqual(
      new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS)
    );
  });

  describe('Runtime', () => {
    describe('project setter', () => {
      it('should set project and call initStatistics', () => {
        const mockProject = {
          identifier: 'projectId',
          status: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        } as Project;

        spyOn(component, 'initStatistics');

        component.project = mockProject;

        expect(component.project).toEqual(mockProject);
        expect(component.initStatistics).toHaveBeenCalled();
      });
    });
    describe('initStatistics', () => {
      const mockStatistics = new AnalysisStatistics([], [], []);
      it('should initialize statistics if conditions are met', () => {
        com3tService.getStatistics.and.returnValue(of(mockStatistics));
        spyOn(component, 'analysisInProgress').and.returnValue(false);
        spyOn(component, 'analysisNotStarted').and.returnValue(false);

        component.project = {
          identifier: 'projectId',
          status: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        } as Project;

        expect(com3tService.getStatistics).toHaveBeenCalledWith('projectId');
        expect(component.statistics).toBe(mockStatistics);
      });

      it('should not initialize statistics if project is in progress', () => {
        // Given analysisInProgress() returns true
        component.statistics = mockStatistics;
        com3tService.getStatistics.and.returnValue(of(mockStatistics));
        spyOn(component, 'analysisInProgress').and.returnValue(true);

        // When setting the project, triggering the setter
        component.project = {
          identifier: 'projectId',
          status: new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS)
        } as Project;

        // Then it should not have called com3tService.getStatistics() and should have reset the statistics
        expect(com3tService.getStatistics).not.toHaveBeenCalled();
        expect(component.statistics).toBeFalsy();
      });

      it('should not initialize statistics if analysis has not started', () => {
        // Given analysisInProgress() returns false and analysisInProgress() returns true
        spyOn(component, 'analysisInProgress').and.returnValue(false);
        spyOn(component, 'analysisNotStarted').and.returnValue(true);

        // When setting the project, triggering the setter
        component.project = {
          identifier: 'projectId',
          status: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE)
        } as Project;

        // Then it should not have called com3tService.getStatistics() and should have reset the statistics
        expect(com3tService.getStatistics).not.toHaveBeenCalled();
        expect(component.statistics).toBeUndefined();
      });

      it('should not initialize statistics if project identifier is not present', () => {
        component.project = {
          status: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        } as Project;

        expect(com3tService.getStatistics).not.toHaveBeenCalled();
        expect(component.statistics).toBeFalsy();
      });
    });

    describe('isInProgress', () => {
      it('should return false if status response is not defined', () => {
        component.statusChangeResult = undefined;
        const result = component.analysisInProgress();
        expect(result).toBe(false);
      });

      it('should return false if statusChangeResult current status is not ANALYSIS_IN_PROGRESS or LOADING_FILES', () => {
        component.statusChangeResult = {
          allowed: false,
          requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
          initialStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.IN_PROGRESS)
        };
        const result = component.analysisInProgress();
        expect(result).toBe(false);
      });

      it('should return true if statusChangeResult status is ANALYSIS_IN_PROGRESS', () => {
        component.statusChangeResult = {
          allowed: false,
          requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
          initialStatus: new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS)
        };
        const result = component.analysisInProgress();
        expect(result).toBe(true);
      });

      it('should return true if statusChangeResult status is LOADING_FILES', () => {
        component.statusChangeResult = {
          allowed: false,
          requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
          initialStatus: new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
        };
        const result = component.analysisInProgress();
        expect(result).toBe(true);
      });
    });

    describe('analysisNotStarted', () => {
      it('should return true if statusChangeResult is not defined', () => {
        component.statusChangeResult = undefined;
        const result = component.analysisNotStarted();
        expect(result).toBe(true);
      });

      it('should return true if statusChangeResult status is CREATED', () => {
        component.statusChangeResult = {
          allowed: false,
          requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
          initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE)
        };
        const result = component.analysisNotStarted();
        expect(result).toBe(true);
      });

      it('should return false if statusChangeResult status is not CREATED', () => {
        component.statusChangeResult = {
          allowed: false,
          requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
          initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE)
        };
        const result = component.analysisNotStarted();
        expect(result).toBe(false);
      });
    });
  });

  describe('Test update statusChange', () => {
    it('should update the status change result', () => {
      // Given the result is undefined
      expect(component.statusChangeResult).toBeUndefined();
      const newStatusChange: StatusChecker = {
        allowed: false,
        requestedStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
        initialStatus: new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE)
      };

      // When the statusCheckerComponent emits a new value
      fixture.debugElement
        .query(By.directive(StatusCheckerComponent))
        .componentInstance.resultChange.emit(newStatusChange);

      // Then it should update the value
      expect(component.statusChangeResult).toEqual(newStatusChange);
    });
  });
});
