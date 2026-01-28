import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SourceComponent } from './source.component';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';
import { Project } from '../../../core/model/project/project';
import { ConfigurationSettingsFilesComponent } from '../configuration-settings-files/configuration-settings-files.component';
import { RouterTestingModule } from '@angular/router/testing';
import { mockService } from '../../../../testing/utils/test.utils';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { ToastService } from '../../../shared/toast/toast.service';
import { ModalService } from '../../../shared/modals/modal.service';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FilesTableComponent } from '../../../shared/components/files-table/files-table.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

describe('SourceComponent', () => {
  let component: SourceComponent;
  let fixture: ComponentFixture<SourceComponent>;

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
      declarations: [ConfigurationSettingsFilesComponent, FilesTableComponent, SourceComponent]
    });

    fixture = TestBed.createComponent(SourceComponent);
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
