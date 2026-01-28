import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from '../../../navbar/navbar.component';
import {
  NgbModal,
  NgbModalModule,
  NgbModalRef,
  NgbPaginationModule,
  NgbTypeaheadModule
} from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { RouterTestingModule } from '@angular/router/testing';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { mockService } from '../../../../testing/utils/test.utils';
import { of } from 'rxjs';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';
import { SharedModule } from '../../../shared/shared.module';
import { Project } from '../../../core/model/project/project';
import { CommonModule } from '@angular/common';
import { ProjectsRoutingModule } from '../../projects-routing.module';
import { SimpleConfirmModalComponent } from '../../../shared/modals/simple-confirm-modal/simple-confirm-modal.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { ConfigurationSettingsFilesComponent } from './configuration-settings-files.component';
import { FileAction } from '../../../shared/components/files-table/file-action';
import { FileActionType } from '../../../shared/components/files-table/file-action-type';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { UploadFileModalComponent } from '../../../shared/modals/upload-file-modal/upload-file-modal.component';
import { IStorageObjectInfo } from '../../../core/model/storage/storage-object-info.interface';

describe('ConfigurationSettingsFilesComponent', () => {
  let component: ConfigurationSettingsFilesComponent;
  let fixture: ComponentFixture<ConfigurationSettingsFilesComponent>;

  let storageObjectService: jasmine.SpyObj<StorageObjectService>;
  let modalService: NgbModal;

  let project1: Project;
  const storageObjects = generateStorageObjects(20);

  beforeEach(() => {
    project1 = new Project('p1', 'First');

    TestBed.configureTestingModule({
      imports: [
        ProjectsRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        CommonModule,
        NgbTypeaheadModule,
        NgbPaginationModule,
        NavbarComponent,
        RouterTestingModule,
        FontAwesomeModule,
        SimpleConfirmModalComponent,
        NgbModalModule,
        SharedModule,
        HttpClientTestingModule
      ],
      declarations: [ConfigurationSettingsFilesComponent],
      providers: [
        mockService(StorageObjectService, 'StorageObjectService', [
          'list',
          'delete',
          'downloadOne',
          'downloadMulti'
        ])
      ]
    });

    storageObjectService = TestBed.inject<StorageObjectService>(
      StorageObjectService
    ) as jasmine.SpyObj<StorageObjectService>;
    storageObjectService.list.and.returnValue(of(storageObjects));

    fixture = TestBed.createComponent(ConfigurationSettingsFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    modalService = TestBed.inject(NgbModal);

    component.project = project1;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the storage objects', () => {
    component.refresh();
    expect(component.storageObjects).toHaveSize(storageObjects.length);
  });

  it('should not open modal if the project is not defined', () => {
    component.project = undefined;
    spyOn(modalService, 'open');

    component.selectFileToUpload();

    expect(modalService.open).toHaveBeenCalledTimes(0);
  });

  it('should open modal if the project is defined', () => {
    const componentInstance: Partial<UploadFileModalComponent> = {
      projectId: '',
      storageObjectType: StorageObjectType.SOURCES,
      action: of(),
      selectDirectory: undefined
    } as unknown as Partial<UploadFileModalComponent>;
    component.storageObjectType = StorageObjectType.PROJECT;

    const modal = { componentInstance } as unknown as NgbModalRef;
    const spy = spyOn(modalService, 'open');
    spy.and.returnValue(modal);
    component.selectFileToUpload();

    expect(modalService.open).toHaveBeenCalledOnceWith(UploadFileModalComponent);
    expect(modal.componentInstance.selectDirectory).toBeUndefined();
    expect(modal.componentInstance.projectId).toEqual(component.project?.identifier);
    expect(modal.componentInstance.storageObjectType).toEqual(StorageObjectType.PROJECT);
  });

  it('should open modal with the select folder flag as true', () => {
    const componentInstance: Partial<UploadFileModalComponent> = {
      projectId: component.project?.identifier,
      storageObjectType: StorageObjectType.SOURCES,
      action: of(),
      selectDirectory: undefined
    } as unknown as Partial<UploadFileModalComponent>;
    const modal = { componentInstance } as unknown as NgbModalRef;
    spyOn(modalService, 'open').and.returnValue(modal);

    component.selectFileToUpload(true);

    expect(modalService.open).toHaveBeenCalledOnceWith(UploadFileModalComponent);
    expect(modal.componentInstance.selectDirectory).toBeTrue();
  });

  describe('Test method performAction', () => {
    let mockConfirmModal: NgbModalRef;

    beforeEach(() => {
      mockConfirmModal = {
        componentInstance: {
          confirmationMessage: '',
          action: undefined
        }
      } as unknown as NgbModalRef;
      spyOn(modalService, 'open').and.returnValue(mockConfirmModal);
    });

    it('Should handle delete', done => {
      // Given current objects type is SOURCES
      component.storageObjectType = StorageObjectType.SOURCES;
      // Mocking the confirmation modal
      storageObjectService.delete.and.returnValue(of(undefined));

      // When an file action is triggered
      const storageObject = new StorageObject('path/to/file/abc.json', 123, 'abc.json', 'ver123');
      const action = new FileAction(FileActionType.DELETE, storageObject);
      // So far storageObjectService.list method has not been called yet
      expect(storageObjectService.list).toHaveBeenCalledTimes(0);

      component.performAction(action);

      // Then the modal should have been set up with the right properties
      expect(modalService.open).toHaveBeenCalledWith(SimpleConfirmModalComponent);
      expect(mockConfirmModal.componentInstance.confirmationMessage).toEqual(
        'Are you sure you want to delete this file?'
      );
      expect(typeof mockConfirmModal.componentInstance.action).toEqual('function');

      // And the action associated with the confirm button should lead to storageObjectService.delete method being called
      // and the list being refreshed
      mockConfirmModal.componentInstance.action().subscribe(() => {
        expect(storageObjectService.delete).toHaveBeenCalledWith(
          project1.identifier,
          'abc.json', // with the file name only
          StorageObjectType.SOURCES,
          'ver123'
        );

        expect(storageObjectService.list).toHaveBeenCalledTimes(1);
        expect(storageObjectService.list).toHaveBeenCalledWith(
          project1.identifier,
          StorageObjectType.SOURCES
        );

        done();
      });
    });
    it('should NOT open the modal and delete if the storage object is NOT defined', () => {
      // Given storage object type is SOURCES and project id is defined
      component.storageObjectType = StorageObjectType.SOURCES;
      expect(component.project?.identifier).toBeDefined();

      // When an delete file action is triggered with an undefined StorageObject
      const action: FileAction = new FileAction(
        FileActionType.DELETE,
        undefined as unknown as StorageObject
      );
      component.performAction(action);

      // Then the modal should not have been called
      expect(modalService.open).not.toHaveBeenCalled();
      expect(storageObjectService.delete).not.toHaveBeenCalled();
    });
    it('should NOT open the modal and delete if the project id is NOT defined', done => {
      // Given storage object type is CONFIGURATION_RULES and project id is NOT defined
      component.storageObjectType = StorageObjectType.CONFIGURATION_RULES;
      if (component.project) {
        component.project.identifier = undefined as unknown as string;
      } else {
        fail();
      }

      // When an delete file action is triggered with a defined StorageObject
      const action: FileAction = new FileAction(
        FileActionType.DELETE,
        new StorageObject('myObject1', 123, 'myObject1')
      );
      component.performAction(action);

      // Then the modal should have been instantiated and open
      expect(mockConfirmModal.componentInstance.confirmationMessage).toEqual(
        'Are you sure you want to delete this file?'
      );
      expect(typeof mockConfirmModal.componentInstance.action).toEqual('function');
      expect(modalService.open).toHaveBeenCalledWith(SimpleConfirmModalComponent);

      mockConfirmModal.componentInstance.action().subscribe(() => {
        expect(storageObjectService.delete).not.toHaveBeenCalled();
        done();
      });
    });
    it('should NOT open the modal and delete if the storageObjectType is NOT defined', done => {
      // Given storage object type is undefined and project id is defined
      component.storageObjectType = undefined;
      expect(component.project?.identifier).toBeDefined();

      // When an delete file action is triggered with a defined StorageObject
      const action: FileAction = new FileAction(
        FileActionType.DELETE,
        new StorageObject('noStorageObjectType', 123, 'noStorageObjectType')
      );
      component.performAction(action);

      // Then the modal should have been instantiated and open
      expect(modalService.open).toHaveBeenCalledWith(SimpleConfirmModalComponent);
      expect(mockConfirmModal.componentInstance.confirmationMessage).toEqual(
        'Are you sure you want to delete this file?'
      );
      expect(typeof mockConfirmModal.componentInstance.action).toEqual('function');

      mockConfirmModal.componentInstance.action().subscribe(() => {
        expect(storageObjectService.delete).not.toHaveBeenCalled();
        done();
      });
    });
    it('should call download', () => {
      // Given current objects type is CONFIGURATION_RULES
      component.storageObjectType = StorageObjectType.CONFIGURATION_RULES;
      storageObjectService.downloadOne.and.returnValue(of(undefined));
      component.project = new Project('myProjectId');

      // When an download file action is triggered with a defined StorageObject
      const storageObjectToDownload = new StorageObject(
        'storageObjectToDownload',
        123,
        'storageObjectToDownload'
      );
      const action: FileAction = new FileAction(FileActionType.DOWNLOAD, storageObjectToDownload);
      component.performAction(action);

      // Then
      const expected: IStorageObjectInfo = {
        projectId: component.project.identifier,
        storageObjectType: component.storageObjectType,
        objectName: 'storageObjectToDownload'
      };
      expect(storageObjectService.downloadOne).toHaveBeenCalledOnceWith(expected);
    });

    [undefined, new Project()].forEach(p => {
      it('should call NOT download if there s no defined Project Identifier', () => {
        // Given project is not defined
        component.project = p;
        component.storageObjectType = StorageObjectType.CONFIGURATION_RULES;
        storageObjectService.downloadOne.and.returnValue(of(undefined));

        // When an download file action is triggered with a defined StorageObject
        const storageObjectToDownload = new StorageObject(
          'storageObjectToDownload',
          123,
          'storageObjectToDownload'
        );
        const action: FileAction = new FileAction(FileActionType.DOWNLOAD, storageObjectToDownload);
        component.performAction(action);

        // Then
        expect(storageObjectService.downloadOne).not.toHaveBeenCalled();
      });
    });
    it('should call NOT download if there s no defined storageObjectType', () => {
      // Given storageObjectType is not defined
      component.project = new Project('abc');
      component.storageObjectType = undefined;
      storageObjectService.downloadOne.and.returnValue(of(undefined));

      // When an download file action is triggered with a defined StorageObject
      const storageObjectToDownload = new StorageObject(
        'storageObjectToDownload',
        123,
        'storageObjectToDownload'
      );
      const action: FileAction = new FileAction(FileActionType.DOWNLOAD, storageObjectToDownload);
      component.performAction(action);

      // Then
      expect(storageObjectService.downloadOne).not.toHaveBeenCalled();
    });
    it('should call NOT download if there s no storage object', () => {
      // Given everything is well defined
      component.project = new Project('abc');
      component.storageObjectType = StorageObjectType.SOURCES;
      storageObjectService.downloadOne.and.returnValue(of(undefined));

      // When an download file action is triggered with a undefined StorageObject
      const action: FileAction = new FileAction(
        FileActionType.DOWNLOAD,
        undefined as unknown as StorageObject
      );
      component.performAction(action);

      // Then
      expect(storageObjectService.downloadOne).not.toHaveBeenCalled();
    });
  });
});
