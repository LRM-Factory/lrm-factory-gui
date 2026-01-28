import { ComponentFixture, TestBed } from '@angular/core/testing';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';
import { Project } from '../../../core/model/project/project';
import { ConfigurationSettingsFilesComponent } from '../configuration-settings-files/configuration-settings-files.component';
import { RouterTestingModule } from '@angular/router/testing';
import { OutcomingComponent } from './outcoming.component';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { mockService } from '../../../../testing/utils/test.utils';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { ToastService } from '../../../shared/toast/toast.service';
import { ModalService } from '../../../shared/modals/modal.service';
import { FilesTableComponent } from '../../../shared/components/files-table/files-table.component';

describe('OutcomingComponent', () => {
  let component: OutcomingComponent;
  let fixture: ComponentFixture<OutcomingComponent>;

  let project1: Project;
  const storageObjects = generateStorageObjects(20);

  beforeEach(() => {
    project1 = new Project('p1', 'First');

    TestBed.configureTestingModule({
      imports: [NavbarComponent, RouterTestingModule, FaIconComponent, PaginationComponent],
      providers: [
        mockService(StorageObjectService, 'StorageObjectService'),
        mockService(ToastService, 'ToastService'),
        mockService(ModalService, 'ModalService')
      ],
      declarations: [ConfigurationSettingsFilesComponent, FilesTableComponent, OutcomingComponent]
    });

    fixture = TestBed.createComponent(OutcomingComponent);
    component = fixture.componentInstance;

    component.project = project1;
    component.storageObjects = storageObjects;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the storage objects', () => {
    expect(component.storageObjects).toHaveSize(storageObjects.length);
  });
});
