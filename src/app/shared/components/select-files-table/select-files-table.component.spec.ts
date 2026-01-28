import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../../shared.module';
import { generateStorageObjects } from '../../../../testing/utils/storage-object-test.utils';
import { SelectFilesTableComponent } from './select-files-table.component';
import { By } from '@angular/platform-browser';
import { DebugElement, SimpleChanges } from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('SelectFilesTableComponent', () => {
  let component: SelectFilesTableComponent;
  let fixture: ComponentFixture<SelectFilesTableComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbPaginationModule, SharedModule, FormsModule, ReactiveFormsModule],
      providers: [],
      declarations: []
    });
    fixture = TestBed.createComponent(SelectFilesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the second page', () => {
    const storageObjects = generateStorageObjects(20);

    component.storageObjects = storageObjects;
    component.currentPage = 2;
    component.pageSize = 5;
    component.ngOnChanges({
      storageObjects: { currentValue: storageObjects }
    } as unknown as SimpleChanges);

    expect(component.total).toEqual(storageObjects.length);
    expect(component.displayedStorageObjects).toHaveSize(5);
    expect(component.displayedStorageObjects[0].objectName).toEqual(storageObjects[5].objectName);
  });

  describe('Test initial selection', () => {
    it('should load the initial selection in multiple mode', () => {
      const storageObjects = generateStorageObjects(20);

      component.storageObjects = storageObjects;
      component.currentPage = 1;
      component.multiple = true;
      component.selected = [storageObjects[2], storageObjects[4]];
      component.ngOnChanges({
        storageObjects: { currentValue: storageObjects }
      } as unknown as SimpleChanges);

      expect(component.total).toEqual(storageObjects.length);
      expect(component.displayedStorageObjects).toHaveSize(10);
      expect(component.selectedObjects).toEqual([storageObjects[2], storageObjects[4]]);
    });
    it('should keep the selection in multiple mode if page was changed', () => {
      const storageObjects = generateStorageObjects(20);

      component.storageObjects = storageObjects;
      component.currentPage = 2;
      component.pageSize = 5;
      component.multiple = true;
      component.selected = [storageObjects[2], storageObjects[4]];
      component.ngOnChanges({
        storageObjects: { currentValue: storageObjects }
      } as unknown as SimpleChanges);

      expect(component.total).toEqual(storageObjects.length);
      expect(component.displayedStorageObjects).toHaveSize(5);
      expect(component.selectedObjects).toEqual([storageObjects[2], storageObjects[4]]);
    });
    it('should not have any selection in multiple mode if selected was empty', () => {
      const storageObjects = generateStorageObjects(20);

      component.storageObjects = storageObjects;
      component.currentPage = 1;
      component.multiple = true;
      expect(component._selected).toEqual([]);
      component.ngOnChanges({
        storageObjects: { currentValue: storageObjects }
      } as unknown as SimpleChanges);

      expect(component.total).toEqual(storageObjects.length);
      expect(component.displayedStorageObjects).toHaveSize(10);
      expect(component.selectedObjects).toEqual([]);
    });

    it('should load the initial selection in radio mode', () => {
      const storageObjects = generateStorageObjects(20);

      component.storageObjects = storageObjects;
      component.multiple = false;
      component.selected = [storageObjects[5], storageObjects[8]];
      component.ngOnChanges({
        storageObjects: { currentValue: storageObjects }
      } as unknown as SimpleChanges);

      expect(component.total).toEqual(storageObjects.length);
      expect(component.displayedStorageObjects).toHaveSize(10);
      expect(component.selectedObjects).toEqual([storageObjects[5]]);
    });

    it('should select the first element in radio mode if no selected', () => {
      const storageObjects = generateStorageObjects(20);

      component.storageObjects = storageObjects;
      component.multiple = false;
      expect(component._selected).toEqual([]);
      component.ngOnChanges({
        storageObjects: { currentValue: storageObjects }
      } as unknown as SimpleChanges);

      expect(component.total).toEqual(storageObjects.length);
      expect(component.displayedStorageObjects).toHaveSize(10);
      expect(component.selectedObjects).toEqual([storageObjects[0]]);
    });
  });

  const getAllSelectionInputs = (): DebugElement[] =>
    fixture.debugElement.queryAll(By.css('tbody td input.col-content-center'));

  const clickOnCheckboxAtIndex = (
    index: number,
    elements: DebugElement[] = getAllSelectionInputs()
  ): void => {
    elements[index].nativeElement.click();
  };

  const changeStorageObjects = async (
    nextObjects: StorageObject[],
    multiple = true,
    name?: string
  ): Promise<DebugElement[]> => {
    component.storageObjects = nextObjects;
    component.multiple = multiple;
    if (name) {
      component.name = name;
    }
    component.ngOnChanges({
      storageObjects: { currentValue: nextObjects }
    } as unknown as SimpleChanges);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      getAllSelectionInputs().every(
        input => (input.nativeElement.type = multiple ? 'checkbox' : 'radio')
      )
    ).toBeTrue();
    return getAllSelectionInputs();
  };

  const selectItems = async (
    storageObjects: StorageObject[],
    clickIndex: number[],
    expectedSelection: StorageObject[],
    pageSize: number
  ): Promise<void> => {
    await changeStorageObjects(storageObjects);

    const checkBoxes = getAllSelectionInputs();

    expect(component.storageObjectsArray?.length).toEqual(storageObjects.length);
    expect(checkBoxes).toHaveSize(Math.min(pageSize, storageObjects.length));

    clickIndex.forEach(index => clickOnCheckboxAtIndex(index));

    expect(component.selectedObjects).toEqual(expectedSelection);
  };

  it('should set one storage object if multiple is true and select 1 item', async () => {
    const storageObjects = generateStorageObjects(20);
    await selectItems(storageObjects, [0], [storageObjects[0]], component.pageSize);
  });

  it('should set two storage object if multiple is true and select 2 items', async () => {
    component.storageObjects = generateStorageObjects(20);
    const storageObjects = generateStorageObjects(20);
    await selectItems(
      storageObjects,
      [0, 1],
      [storageObjects[0], storageObjects[1]],
      component.pageSize
    );
  });

  it('should set one storage object if multiple is true and select 2 items and unselect one of them', async () => {
    const storageObjects = generateStorageObjects(20);
    await selectItems(
      storageObjects,
      [0, 1],
      [storageObjects[0], storageObjects[1]],
      component.pageSize
    );
    clickOnCheckboxAtIndex(1);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.selectedObjects).toEqual([storageObjects[0]]);
  });

  it('should set one storage object if multiple is false and select 1 item', async () => {
    const storageObjects = generateStorageObjects(20);
    const inputs = await changeStorageObjects(storageObjects, false);

    expect(inputs).toHaveSize(20);
    expect(inputs.every(input => (input.nativeElement.type = 'radio')));

    clickOnCheckboxAtIndex(1);

    expect(component.selectedObjects).toEqual([storageObjects[1]]);
  });

  it('should set one storage object is multiple is false and select 2 item', async () => {
    const storageObjects = generateStorageObjects(20);
    await changeStorageObjects(storageObjects, false);

    clickOnCheckboxAtIndex(1);
    expect(component.selectedObjects).toEqual([storageObjects[1]]);
    clickOnCheckboxAtIndex(2);
    expect(component.selectedObjects).toEqual([storageObjects[2]]);
  });

  describe('Test all checked', () => {
    it('Should be checked if all items are checked', async () => {
      // Given all items in the component are checked
      const storageObjects = generateStorageObjects(10);
      await selectItems(
        storageObjects,
        storageObjects.map((obj, index) => index),
        storageObjects,
        component.pageSize
      );

      fixture.detectChanges();
      expect(component.areAllChecked()).toBeTruthy();
      expect(getAllSelectionInputs().every(input => input.nativeElement.checked)).toBeTruthy();

      const checkAllInput = fixture.debugElement.query(By.css('th.col-check input'));
      expect(checkAllInput).toBeTruthy();
      expect(
        component.storageObjectsArray?.length === component.displayedStorageObjects?.length
      ).toBeTruthy();
      expect(checkAllInput.nativeElement.checked).toBeTruthy();
    });
    it('Should checked all items when clicking on checkAll checkBox ', async () => {
      // Given all items in the component are checked
      const storageObjects = generateStorageObjects(10);
      await changeStorageObjects(storageObjects);

      expect(component.areAllChecked()).toBeFalsy();
      expect(getAllSelectionInputs().every(input => input.nativeElement.checked)).toBeFalse();

      const checkAllInput = fixture.debugElement.query(By.css('th.col-check input'));
      expect(checkAllInput).toBeTruthy();
      checkAllInput.nativeElement.click();

      fixture.detectChanges();

      expect(getAllSelectionInputs().every(input => input.nativeElement.checked)).toBeTrue();
      expect(
        component.storageObjectsArray?.length === component.displayedStorageObjects?.length
      ).toBeTruthy();
      expect(checkAllInput.nativeElement.checked).toBeTruthy();
    });
  });

  describe('Test radio buttons', () => {
    it('Should select the first input radio after initialization', async () => {
      // Given we have 10 storage objects and we are not in multiple mode
      const storageObjects = generateStorageObjects(10);
      const inputRadios: DebugElement[] = await changeStorageObjects(storageObjects, false);

      // When component is ready

      // Then we should have 10 input radios and only the first one should be checked
      expect(inputRadios).toHaveSize(10);
      expect(inputRadios.every(r => r.nativeElement.type === 'radio')).toBeTruthy();
      expect(inputRadios.filter(r => r.nativeElement.checked)).toHaveSize(1);
      expect(inputRadios[0].nativeElement.checked).toBeTruthy();
    });

    it('Should change selection on click and emit the right value', async () => {
      // Given we have 10 storage objects and we are not in multiple mode
      const storageObjects = generateStorageObjects(10);
      const inputRadios: DebugElement[] = await changeStorageObjects(storageObjects, false);
      spyOn(component.selectedChange, 'emit');

      expect(inputRadios[0].nativeElement.checked).toBeTruthy();

      // When we click on the second element
      inputRadios[1].nativeElement.click();
      fixture.detectChanges();

      // Then the second element should be in the selected list and the output should have been emitted
      expect(inputRadios[1].nativeElement.checked).toBeTruthy();
      expect(component.selectedChange.emit).toHaveBeenCalledWith([storageObjects[1]]);
      expect(component.selectedObjects).toEqual([storageObjects[1]]);
      expect(component['formSub']?.closed).toBeFalsy();
    });
  });
});
