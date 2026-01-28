import { FilesTableComponent } from './files-table.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../../shared.module';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';

describe('FilesTableComponent', () => {
  let component: FilesTableComponent;
  let fixture: ComponentFixture<FilesTableComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbPaginationModule, SharedModule],
      providers: [],
      declarations: []
    });
    fixture = TestBed.createComponent(FilesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert size file in human readable text', () => {
    expect(component.humanFileSize(100)).toEqual('100 B');
    expect(component.humanFileSize(1024)).toEqual('1.0 KiB');
    expect(component.humanFileSize(1024, true)).toEqual('1.0 kB');
    expect(component.humanFileSize(4852)).toEqual('4.7 KiB');
    expect(component.humanFileSize(4852, true)).toEqual('4.9 kB');
    expect(component.humanFileSize(4852, true, 2)).toEqual('4.85 kB');
    expect(component.humanFileSize(4852365, true)).toEqual('4.9 MB');
    expect(component.humanFileSize(6985122899, true)).toEqual('7.0 GB');
    expect(component.humanFileSize(4587523699445, true)).toEqual('4.6 TB');
  });

  it('should display the second page', () => {
    const storageObjects = generateStorageObjects(20);

    component.storageObjects = storageObjects;
    component.currentPage = 2;
    component.pageSize = 5;
    component.ngOnChanges();

    expect(component.total).toEqual(storageObjects.length);
    expect(component.displayedStorageObjects).toHaveSize(5);
    expect(component.displayedStorageObjects[0].objectName).toEqual(storageObjects[5].objectName);
  });
});
