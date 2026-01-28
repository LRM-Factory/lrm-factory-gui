import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsRoutingModule } from '../../projects-routing.module';
import { SharedModule } from '../../../shared/shared.module';
import { RouterTestingModule } from '@angular/router/testing';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { MigrationComponent } from './migration.component';
import { Project } from '../../../core/model/project/project';
import { Com3tService } from '../../../core/service/com3t.service';
import { mockService } from '../../../../testing/utils/test.utils';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { MigrationReportComponent } from './migration-report/migration-report.component';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { StatusCheckerComponent } from '../../../shared/components/status-checker/status-checker.component';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalService } from '../../../shared/modals/modal.service';
import { ToastService } from '../../../shared/toast/toast.service';
import {
  TOAST_DEDUPLICATION_STARTED_MSG,
  TOAST_EXPORT_STARTED_MSG,
  TOAST_SYRTIS_IMPORT_STARTED_MSG,
  TOAST_GRAPHDB_IMPORT_STARTED_MSG
} from '../../../core/message/message.constant';
import { SyrtisService } from '../../../core/service/syrtis.service';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TitleCasePipe } from '@angular/common';
import { MigrationEntityType } from './migration-entity-type';
import { GraphDBService } from '../../../core/service/graphdb.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

describe('Test Migration Component', () => {
  let component: MigrationComponent;
  let fixture: ComponentFixture<MigrationComponent>;
  let com3tService: jasmine.SpyObj<Com3tService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let syrtisService: jasmine.SpyObj<SyrtisService>;
  let graphDBService: jasmine.SpyObj<GraphDBService>;

  let titleCasePipe: TitleCasePipe;

  let project: Project;

  beforeEach(() => {
    project = new Project('abc');
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ProjectsRoutingModule,
        SharedModule,
        RouterTestingModule,
        NavbarComponent,
        FormsModule,
        MigrationReportComponent,
        StatusCheckerComponent,
        NgbDropdownModule
      ],
      declarations: [MigrationComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        mockService(Com3tService, 'Com3tService', [
          'runDeduplication',
          'runExport',
          'downloadMigrationResults',
          'isMigrationExportAvailable'
        ]),
        mockService(SyrtisService, 'SyrtisService', ['runSyrtisImport']),
        mockService(ModalService, 'ModalService', ['error', 'selectGraphDBRepository']),
        mockService(ToastService, 'ToastService', ['success']),
        mockService(GraphDBService, 'GraphDBService', ['runGraphDBImport']),
        TitleCasePipe
      ]
    });

    com3tService = TestBed.inject<Com3tService>(Com3tService) as jasmine.SpyObj<Com3tService>;
    com3tService.runDeduplication.and.returnValue(of(undefined));
    com3tService.runExport.and.returnValue(of(undefined));
    com3tService.isMigrationExportAvailable.and.returnValue(of(true));

    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
    syrtisService = TestBed.inject(SyrtisService) as jasmine.SpyObj<SyrtisService>;
    graphDBService = TestBed.inject(GraphDBService) as jasmine.SpyObj<GraphDBService>;

    titleCasePipe = TestBed.inject(TitleCasePipe);
    fixture = TestBed.createComponent(MigrationComponent);
    component = fixture.componentInstance;
    component.project = project;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  describe('Component status', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
      // Should initialize the Deduplicate dropdowns

      expect(fixture.debugElement.queryAll(By.css('.deduplication-btn')).length).toBe(3);
      expect(component.downloadAvailable).toBeTrue();
    });
  });

  describe('Check if the export can be performed', () => {
    it('should be able to run the export if statusChange is allowed', () => {
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE)
      };
      expect(component.canChangeStatus()).toBeTrue();
    });
    it('should NOT be able to run the export if statusChange is NOT allowed', () => {
      component.statusChangeResult = {
        allowed: false,
        initialStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE)
      };
      expect(component.canChangeStatus()).toBeFalse();
    });
  });

  describe('Check if the deduplication run works', () => {
    /* Simulates click on button after inspecting the dom element */
    const checkDeduplicateButtonAndClick = (index: number, type: MigrationEntityType): void => {
      const button: DebugElement | undefined = fixture.debugElement
        .queryAll(By.css('.deduplication-btn'))
        .at(index);
      expect(button).toBeTruthy();
      if (button) {
        expect(button.nativeElement.innerText).toContain(
          `Deduplicate ${titleCasePipe.transform(type)}`
        );
        button.triggerEventHandler('click', null);
        fixture.detectChanges();
      }
    };

    it('should call deduplicate work', () => {
      component.project = new Project('projectForDeduplicationId');
      spyOn(component, 'canChangeStatus').and.returnValue(true);
      com3tService.runDeduplication.and.returnValue(of(undefined));
      const button: DebugElement | undefined = fixture.debugElement
        .queryAll(By.css('div[ngbDropdown] button'))
        .at(0);

      if (!button?.nativeElement) {
        fail('Button deduplicate work should be defined');
      } else {
        expect(button).toBeTruthy();
        expect(button.nativeElement.innerText).toContain('Deduplicate Work');
        button.triggerEventHandler('click', null);
        fixture.detectChanges();

        expect(com3tService.runDeduplication).toHaveBeenCalledOnceWith(
          'projectForDeduplicationId',
          MigrationEntityType.WORK
        );
        expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_DEDUPLICATION_STARTED_MSG);
      }
    });

    Object.values(MigrationEntityType)
      .filter(e => e !== MigrationEntityType.WORK)
      .forEach((value: MigrationEntityType, index: number) => {
        it('should call depuplication for entity : ' + value, () => {
          component.project = new Project('projectId');
          spyOn(component, 'canChangeStatus').and.returnValue(true);
          com3tService.runDeduplication.and.returnValue(of(undefined));

          checkDeduplicateButtonAndClick(index, value);

          expect(com3tService.runDeduplication).toHaveBeenCalledOnceWith('projectId', value);
          expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_DEDUPLICATION_STARTED_MSG);
        });
      });

    it('should not run the deduplication if the project is undefined', () => {
      component.project = undefined;
      component.runDeduplication(MigrationEntityType.ALL);

      expect(com3tService.runDeduplication).toHaveBeenCalledTimes(0);
      expect(toastService.success).toHaveBeenCalledTimes(0);
    });
  });

  describe('Check if the export run works', () => {
    it('should run the export if the project is defined', () => {
      component.runExport();
      expect(com3tService.runExport).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_EXPORT_STARTED_MSG);
    });
    it('should not run the export if the project is undefined', () => {
      component.project = undefined;
      component.runExport();

      expect(com3tService.runExport).toHaveBeenCalledTimes(0);
    });
  });

  describe('Check if the syrtis import run works', () => {
    it('should run the syrtis import if the project is defined', () => {
      syrtisService.runSyrtisImport.and.returnValue(of(''));
      component.runSyrtisImport();
      expect(syrtisService.runSyrtisImport).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_SYRTIS_IMPORT_STARTED_MSG);
    });
    it('should not run the export if the project is undefined', () => {
      component.project = undefined;
      component.runSyrtisImport();

      expect(syrtisService.runSyrtisImport).toHaveBeenCalledTimes(0);
    });
  });

  describe('Check if the report is rendered', () => {
    it('should display the report if the stats array is NOT empty', () => {
      // Given undefined migration stats - migrationReportComponent should not be displayed
      expect(component.migrationStats).toBeUndefined();
      let rows = fixture.debugElement.queryAll(By.css('.container .row'));
      let migrationReportComponent: DebugElement = fixture.debugElement.query(
        By.directive(MigrationReportComponent)
      );
      expect(rows.length).toEqual(2);
      expect(migrationReportComponent).toBeNull();

      // When there are some migration stats
      component.migrationStats = [
        { title: 'MigStats2', type: 'other', value: 'abc', description: 'stats2', batchNumber: 45 },
        { title: 'MigStats4', type: 'info', value: '001', description: 'stats4', batchNumber: 145 }
      ];
      fixture.detectChanges();

      // Then we should have the MigrationReportComponent rendered
      rows = fixture.debugElement.queryAll(By.css('.container .row'));
      migrationReportComponent = fixture.debugElement.query(By.directive(MigrationReportComponent));
      expect(rows.length).toEqual(3);
      expect(migrationReportComponent).toBeTruthy();
    });
    it('should not display the report if the stats array is empty', () => {
      // When NO migration stats
      component.migrationStats = [];
      fixture.detectChanges();

      // Then no MigrationReportComponent rendered
      const rows = fixture.debugElement.queryAll(By.css('.container .row'));
      const migrationReportComponent = fixture.debugElement.query(
        By.directive(MigrationReportComponent)
      );

      expect(rows.length).toEqual(2);
      expect(migrationReportComponent).toBeNull();
    });
  });

  describe('Test downloadMigrationResults', () => {
    it('should download the results if project identifier is defined', () => {
      component.project = new Project('projectId');
      com3tService.downloadMigrationResults.and.returnValue(of(undefined));
      component.downloadInProgress = true;

      component.downloadMigrationResults();

      expect(com3tService.downloadMigrationResults).toHaveBeenCalledOnceWith('projectId');
      expect(component.downloadInProgress).toBeFalse();
    });
    it('should NOT download the results if project identifier is NOT defined', () => {
      component.project = new Project(undefined);

      component.downloadMigrationResults();

      expect(com3tService.downloadMigrationResults).not.toHaveBeenCalled();
    });
  });

  describe('Test isDownloadDisabled', () => {
    [
      {
        downloadInProgress: true,
        downloadAvailable: true,
        expectedResult: true
      },
      {
        downloadInProgress: true,
        downloadAvailable: false,
        expectedResult: true
      },
      {
        downloadInProgress: false,
        downloadAvailable: true,
        expectedResult: false
      },
      {
        downloadInProgress: false,
        downloadAvailable: false,
        expectedResult: true
      }
    ].forEach(({ downloadInProgress, downloadAvailable, expectedResult }) => {
      it(`should return ${expectedResult} when downloadAvailable is ${downloadAvailable}`, () => {
        component.downloadInProgress = downloadInProgress;
        component.downloadAvailable = downloadAvailable;
        expect(component.isDownloadDisabled()).toEqual(expectedResult);
      });
    });
  });

  describe('Test handleError', () => {
    it('should use error if present', () => {
      // Given an error message and error field is present
      const error = { message: 'Second message', error: 'First message' } as HttpErrorResponse;

      component.handleError(error, 'Other message').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith('First message');
    });
    it('should use error message if present', () => {
      // Given an error message is present
      const error = { message: 'Error message' } as HttpErrorResponse;

      component.handleError(error, 'Other message').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith('Error message');
    });

    it('should use the other error message if error message is NOT present', () => {
      // Given an error message is present
      const error = { status: 400 } as HttpErrorResponse;

      component.handleError(error, 'Other message').subscribe();

      expect(modalService.error).toHaveBeenCalledOnceWith('Other message');
    });
  });

  describe('Test GraphDB import', () => {
    it('should run GraphDB import when project is defined and modal returns a valid result', () => {
      // Given a defined project and a modal that returns a valid result
      const modalRef = jasmine.createSpyObj('NgbModalRef', ['result']);
      modalRef.result = Promise.resolve({ repositoryId: 'testRepo', clearRepository: true });

      component.project = new Project('projectId');
      modalService.selectGraphDBRepository.and.returnValue(modalRef);
      graphDBService.runGraphDBImport.and.returnValue(of('repo'));

      // When calling runGraphDBImport
      component.runGraphDBImport();

      // Then the modal should be opened with the right parameters
      expect(modalService.selectGraphDBRepository).toHaveBeenCalled();

      // And after resolving the modal, GraphDBService should be called
      fixture.whenStable().then(() => {
        expect(graphDBService.runGraphDBImport).toHaveBeenCalledWith('projectId', 'testRepo', true);
        expect(toastService.success).toHaveBeenCalledWith(TOAST_GRAPHDB_IMPORT_STARTED_MSG);
      });
    });

    it('should not run GraphDB import when modal returns empty result', () => {
      // Given a defined project but modal returns an empty result
      const modalRef = jasmine.createSpyObj('NgbModalRef', ['result']);
      modalRef.result = Promise.resolve(null);

      component.project = new Project('projectId');
      modalService.selectGraphDBRepository.and.returnValue(modalRef);

      // When calling runGraphDBImport
      component.runGraphDBImport();

      // Then the modal should be opened
      expect(modalService.selectGraphDBRepository).toHaveBeenCalled();

      // But GraphDBService should not be called with the empty result
      fixture.whenStable().then(() => {
        expect(graphDBService.runGraphDBImport).not.toHaveBeenCalled();
        expect(toastService.success).not.toHaveBeenCalled();
      });
    });
  });
});
