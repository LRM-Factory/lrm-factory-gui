import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurationFilesComponent } from './configuration-files.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { SelectFilesTableComponent } from '../../../../shared/components/select-files-table/select-files-table.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { ReactiveFormsModule } from '@angular/forms';
import { StorageObject } from '../../../../core/model/storage/storage-object';
import { ObjectsDownload } from './objects-download';

describe('ConfigurationFilesComponent', () => {
  let component: ConfigurationFilesComponent;
  let fixture: ComponentFixture<ConfigurationFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaIconComponent, PaginationComponent, ReactiveFormsModule],
      declarations: [SelectFilesTableComponent, ConfigurationFilesComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfigurationFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  [{ key: 'Enter' }, { key: ' ' }].forEach(({ key }) => {
    it(`should emit download if key ${key} is pressed`, () => {
      component.selectedObjects = [new StorageObject('objectNameTest1', 2, 'objectNameTest1')];
      spyOn(component.downloadObject, 'emit');

      component.onKeyUp({ key } as KeyboardEvent);

      expect(component.downloadObject.emit).toHaveBeenCalledWith(
        new ObjectsDownload(component.selectedObjects, component.onDownloadComplete)
      );
    });
  });
  [{ key: 'a' }, { key: 'ArrowLeft' }].forEach(({ key }) => {
    it(`should emit download if other keys like ${key} are pressed`, () => {
      component.selectedObjects = [new StorageObject('objectNameTest1', 2, 'objectNameTest1')];
      spyOn(component.downloadObject, 'emit');

      component.onKeyUp({ key } as KeyboardEvent);

      expect(component.downloadObject.emit).not.toHaveBeenCalled();
    });
  });
  it('should emit and set downloadinprogress to true', () => {
    // Given
    component.downloadInProgress = false;
    spyOn(component.downloadObject, 'emit');
    component.selectedObjects = [new StorageObject('objectNameTest1', 123, 'objectNameTest1')];

    component.emitDownloadEvent();

    expect(component.downloadObject.emit).toHaveBeenCalledOnceWith(
      new ObjectsDownload(component.selectedObjects, component.onDownloadComplete)
    );
    expect(component.downloadInProgress).toBeTrue();
  });

  it('should update downloadInProgress', () => {
    // Given downloadinprogress is true
    component.downloadInProgress = true;

    // When calling
    component.onDownloadComplete();

    // Then
    expect(component.downloadInProgress).toBeFalse();
  });
});
