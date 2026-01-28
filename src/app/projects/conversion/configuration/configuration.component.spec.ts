import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigurationComponent } from './configuration.component';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';
import { ProjectsRoutingModule } from '../../projects-routing.module';
import { SharedModule } from '../../../shared/shared.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Com3tService } from '../../../core/service/com3t.service';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { mockService } from '../../../../testing/utils/test.utils';
import { ConversionSettings } from '../../../core/model/project/conversion-settings';
import { ConversionSettingsService } from '../../../core/service/conversion-settings.service';
import { ToastService } from '../../../shared/toast/toast.service';
import {
  RUN_ANALYSIS_ERROR_MSG,
  TOAST_ANALYSIS_STARTED_MSG,
  TOAST_CONVERSION_SETTINGS_SAVED_MSG
} from '../../../core/message/message.constant';
import { ModalService } from '../../../shared/modals/modal.service';
import { HttpErrorResponse } from '@angular/common/http';
import { StatusCheckerComponent } from '../../../shared/components/status-checker/status-checker.component';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { ConfigurationFilesComponent } from './configuration-files/configuration-files.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { By } from '@angular/platform-browser';
import { Project } from '../../../core/model/project/project';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { ObjectsDownload } from './configuration-files/objects-download';

describe('Test Configuration Component', () => {
  let component: ConfigurationComponent;
  let fixture: ComponentFixture<ConfigurationComponent>;
  let com3tService: jasmine.SpyObj<Com3tService>;
  let conversionSettingsService: jasmine.SpyObj<ConversionSettingsService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let storageObjectService: jasmine.SpyObj<StorageObjectService>;

  let conversionSettings: ConversionSettings;
  let storageObjects: StorageObject[];

  beforeEach(() => {
    storageObjects = generateStorageObjects(20);
    conversionSettings = new ConversionSettings(
      'conv1',
      'p1',
      ['test.json', 't.json'],
      'r.json',
      'i.json',
      'o.json'
    );

    TestBed.configureTestingModule({
      imports: [
        ProjectsRoutingModule,
        SharedModule,
        HttpClientTestingModule,
        RouterTestingModule,
        NavbarComponent,
        StatusCheckerComponent,
        FaIconComponent
      ],
      declarations: [ConfigurationComponent, ConfigurationFilesComponent],
      providers: [
        mockService(Com3tService, 'Com3tService', ['runAnalysis']),
        mockService(ConversionSettingsService, 'ConversionSettingsService', ['save']),
        mockService(ToastService, 'ToastService', ['success', 'error']),
        mockService(ModalService, 'ModalService', ['error']),
        mockService(StorageObjectService, 'StorageObjectService', ['downloadOne', 'downloadMulti'])
      ]
    });
    com3tService = TestBed.inject<Com3tService>(Com3tService) as jasmine.SpyObj<Com3tService>;
    storageObjectService = TestBed.inject<StorageObjectService>(
      StorageObjectService
    ) as jasmine.SpyObj<StorageObjectService>;
    conversionSettingsService = TestBed.inject<ConversionSettingsService>(
      ConversionSettingsService
    ) as jasmine.SpyObj<ConversionSettingsService>;
    toastService = TestBed.inject<ToastService>(ToastService) as jasmine.SpyObj<ToastService>;
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;

    fixture = TestBed.createComponent(ConfigurationComponent);
    component = fixture.componentInstance;
    component.conversionSettings = conversionSettings;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  describe('Component status', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
      expect(component.requestedStatus).toEqual(
        new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
      );
    });
  });

  describe('Manage the storage objects', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should set Sources', () => {
      component.selectSourceStorageObjects(storageObjects);
      expect(component.selectedSourceStorageObjects).toHaveSize(storageObjects.length);
    });

    it('should set Rules', () => {
      component.selectRulesStorageObjects(storageObjects);
      expect(component.selectedRulesStorageObjects).toHaveSize(storageObjects.length);
    });

    it('should set Incoming', () => {
      component.selectIncomingStorageObjects(storageObjects);
      expect(component.selectedIncomingStorageObjects).toHaveSize(storageObjects.length);
    });

    it('should set Outcoming', () => {
      component.selectOutcomingStorageObjects(storageObjects);
      expect(component.selectedOutcomingStorageObjects).toHaveSize(storageObjects.length);
    });
  });

  describe('Check if the analysis can be performed', () => {
    it('should not run analysis if sources is not defined', () => {
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectSourceStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeFalsy();
    });
    it('should not run analysis if rules is not defined', () => {
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectRulesStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeFalsy();
    });
    it('should not run analysis if incoming is not defined', () => {
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectIncomingStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeFalsy();
    });
    it('should not run analysis if outcoming is not defined', () => {
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectOutcomingStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeFalsy();
    });
    it('should not run analysis if status change is not allowed', () => {
      // Given status change is NOT allowed
      component.statusChangeResult = {
        allowed: false,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectSourceStorageObjects(storageObjects);
      component.selectRulesStorageObjects(storageObjects);
      component.selectIncomingStorageObjects(storageObjects);
      component.selectOutcomingStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeFalse();
    });
    it('should run analysis if outcoming is defined and status change is allowed', () => {
      // Given status change is allowed and all objects are defined
      component.statusChangeResult = {
        allowed: true,
        initialStatus: new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
      };
      component.selectSourceStorageObjects(storageObjects);
      component.selectRulesStorageObjects(storageObjects);
      component.selectIncomingStorageObjects(storageObjects);
      component.selectOutcomingStorageObjects(storageObjects);

      expect(component.canChangeStatus()).toBeTrue();
    });
  });
  describe('Check if the analysis run works', () => {
    it('should not run analysis if the conversion settings is not defined', () => {
      component.conversionSettings = undefined;

      component.runAnalysis();

      expect(conversionSettingsService.save).toHaveBeenCalledTimes(0);
      expect(toastService.success).toHaveBeenCalledTimes(0);
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(com3tService.runAnalysis).toHaveBeenCalledTimes(0);
    });

    it('should  run analysis if the conversion settings is defined', () => {
      conversionSettingsService.save.and.returnValue(of(conversionSettings));
      com3tService.runAnalysis.and.returnValue(of(undefined));

      component.selectSourceStorageObjects(storageObjects);
      component.selectRulesStorageObjects(storageObjects);
      component.selectIncomingStorageObjects(storageObjects);
      component.selectOutcomingStorageObjects(storageObjects);
      component.conversionSettings = conversionSettings;

      component.runAnalysis();

      expect(conversionSettingsService.save).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledTimes(2);
      expect(toastService.success).toHaveBeenCalledWith(TOAST_ANALYSIS_STARTED_MSG);
      expect(toastService.success).toHaveBeenCalledWith(TOAST_CONVERSION_SETTINGS_SAVED_MSG);
      expect(toastService.error).toHaveBeenCalledTimes(0);
      expect(com3tService.runAnalysis).toHaveBeenCalledTimes(1);
    });

    it('should show the error toast if run analysis failed', () => {
      conversionSettingsService.save.and.returnValue(of(conversionSettings));
      const error = { message: 'Conversion failed' } as HttpErrorResponse;
      com3tService.runAnalysis.and.returnValue(throwError(() => error));

      component.selectSourceStorageObjects(storageObjects);
      component.selectRulesStorageObjects(storageObjects);
      component.selectIncomingStorageObjects(storageObjects);
      component.selectOutcomingStorageObjects(storageObjects);
      component.conversionSettings = conversionSettings;

      component.runAnalysis();

      expect(conversionSettingsService.save).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(TOAST_CONVERSION_SETTINGS_SAVED_MSG);
      expect(modalService.error).toHaveBeenCalledOnceWith(RUN_ANALYSIS_ERROR_MSG, error);
      expect(com3tService.runAnalysis).toHaveBeenCalledTimes(1);
    });
  });

  describe('Test object download', () => {
    [
      { title: 'Sources', storageObjectType: StorageObjectType.SOURCES },
      { title: 'Rules', storageObjectType: StorageObjectType.CONFIGURATION_RULES },
      { title: 'Incoming Grid', storageObjectType: StorageObjectType.CONFIGURATION_INCOMING },
      { title: 'Outcoming Grid', storageObjectType: StorageObjectType.CONFIGURATION_OUTCOMING }
    ].forEach(({ title, storageObjectType }) => {
      it(`should download the ${storageObjectType.toString()} objects`, () => {
        // Given there are 1 selected object
        const rules = [new StorageObject('myRules/ruleNumber1/r1.json', 100, 'r1.json')];
        component.project = new Project('projectId');
        storageObjectService.downloadOne.and.returnValue(of(undefined));
        const ruleConfigComponent: ConfigurationFilesComponent = fixture.debugElement
          .queryAll(By.directive(ConfigurationFilesComponent))
          .filter(c => c.componentInstance.title === title)[0].componentInstance;

        // When child component emit a download event
        ruleConfigComponent.downloadObject.emit(new ObjectsDownload(rules));
        fixture.detectChanges();

        // Then storage service should be called with the right parameters
        expect(storageObjectService.downloadOne).toHaveBeenCalledWith({
          projectId: 'projectId',
          storageObjectType,
          objectName: 'r1.json'
        });
      });
    });

    [new Project(), new Project('')].forEach(project => {
      it('should not download if project id is not defined', () => {
        // Given there are 1 selected object
        const rules = [new StorageObject('myRules/ruleNumber1/r1.json', 100, 'r1.json')];
        component.project = project;
        storageObjectService.downloadOne.and.returnValue(of(undefined));
        const ruleConfigComponent: ConfigurationFilesComponent = fixture.debugElement
          .queryAll(By.directive(ConfigurationFilesComponent))
          .filter(c => c.componentInstance.title === 'Rules')[0].componentInstance;

        // When child component emit a download event
        ruleConfigComponent.downloadObject.emit(new ObjectsDownload(rules));
        fixture.detectChanges();

        // Then no call to download
        expect(storageObjectService.downloadOne).toHaveBeenCalledTimes(0);
      });
    });
    [
      [],
      [new StorageObject('object1', 111, 'object1'), new StorageObject('object2', 333, 'object2')]
    ].forEach(storageObjects => {
      it('should not download if selected objects are empty or more than 1', () => {
        // Given a defined project with id
        component.project = new Project('projectId');
        storageObjectService.downloadMulti.and.returnValue(of(undefined));
        const ruleConfigComponent: ConfigurationFilesComponent = fixture.debugElement
          .queryAll(By.directive(ConfigurationFilesComponent))
          .filter(c => c.componentInstance.title === 'Rules')[0].componentInstance;

        // When child component emit a download event
        ruleConfigComponent.downloadObject.emit(new ObjectsDownload(storageObjects));
        fixture.detectChanges();

        // Then no call to download
        expect(storageObjectService.downloadOne).toHaveBeenCalledTimes(0);
      });
    });
    it('should download multi if more than one storage objects selected', () => {
      // Given a defined project with id
      component.project = new Project('projectId');
      storageObjectService.downloadOne.and.returnValue(of(undefined));
      storageObjectService.downloadMulti.and.returnValue(of(undefined));

      const spyCallBack = jasmine.createSpy('SpyCallback');
      const objectsDownload = new ObjectsDownload(
        [
          new StorageObject('myObject1', 123, 'myObject1'),
          new StorageObject('myObject2', 567, 'myObject2')
        ],
        spyCallBack
      );

      component.download(objectsDownload, StorageObjectType.CONFIGURATION_OUTCOMING);

      expect(storageObjectService.downloadOne).not.toHaveBeenCalled();
      expect(storageObjectService.downloadMulti).toHaveBeenCalledOnceWith(
        'projectId',
        ['myObject1', 'myObject2'],
        StorageObjectType.CONFIGURATION_OUTCOMING
      );
      expect(spyCallBack).toHaveBeenCalledTimes(1);
    });
    it('should always call the download callback if multi even if the call throws', () => {
      // Given a defined project with id
      component.project = new Project('projectId');
      storageObjectService.downloadOne.and.returnValue(of(undefined));
      storageObjectService.downloadMulti.and.returnValue(throwError(() => 'It crashed!'));

      const spyCallBack = jasmine.createSpy('SpyCallback');
      const objectsDownload = new ObjectsDownload(
        [
          new StorageObject('myObject1', 123, 'myObject1'),
          new StorageObject('myObject2', 567, 'myObject2')
        ],
        spyCallBack
      );

      component.download(objectsDownload, StorageObjectType.CONFIGURATION_INCOMING);

      expect(storageObjectService.downloadOne).not.toHaveBeenCalled();
      expect(storageObjectService.downloadMulti).toHaveBeenCalledOnceWith(
        'projectId',
        ['myObject1', 'myObject2'],
        StorageObjectType.CONFIGURATION_INCOMING
      );
      expect(spyCallBack).toHaveBeenCalledTimes(1);
    });
  });
});
