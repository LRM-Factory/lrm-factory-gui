import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { SelectFileForm } from './select-file-form.interface';
import { findFirst } from '../../../core/utils/collection.utils';
import { findStorageObject } from '../../../core/utils/file.utils';

@Component({
  selector: 'lrm-select-files-table',
  templateUrl: './select-files-table.component.html',
  styleUrls: ['../files-table/files-table.component.scss']
})
export class SelectFilesTableComponent implements OnChanges, OnDestroy {
  formArrayName = 'storageObjects';
  _selected: StorageObject[] = [];
  private formSub?: Subscription;

  storageForm: FormGroup = new FormGroup({
    [this.formArrayName]: new FormArray([])
  });

  @Input()
  storageObjects: StorageObject[] = [];

  @Input()
  multiple = false;

  @Input()
  name = 'defaultStorageObjectName';

  @Input() set selected(selected: StorageObject[] | undefined) {
    this._selected = selected ?? [];
    this.initSelected(this._selected);
  }

  @Output() selectedChange = new EventEmitter<StorageObject[]>();

  /** List of storage objects displayed */
  displayedStorageObjects: StorageObject[] = [];

  /**
   * For pagination - total number of storage objects
   */
  total?: number;

  /**
   * Current page
   */
  currentPage = 1;

  /**
   * Current number of storage per page, defined by the select
   */
  pageSize = 10;

  /**
   * Returns the Form array containing the state of all the checkBoxes / radios
   */
  get storageObjectsArray(): FormArray<FormGroup<SelectFileForm>> {
    return this.storageForm.get(this.formArrayName) as FormArray;
  }

  /**
   * Return all the storage objects that are currently selected
   */
  get selectedObjects(): StorageObject[] {
    let storageObject: (StorageObject | undefined)[];
    if (this.multiple) {
      storageObject = this.storageObjectsArray
        .getRawValue()
        .filter(value => value.checked)
        .map(value => findStorageObject(this.storageObjects, value.objectName))
        .filter(Boolean);
    } else {
      storageObject = [
        findStorageObject(this.storageObjects, this.storageForm.get(this.name)?.value)
      ];
    }
    return storageObject.filter(Boolean) as StorageObject[];
  }

  constructor(private readonly formBuilder: FormBuilder) {
    this.formSub = this.storageForm.valueChanges.subscribe(() => {
      this.selectedChange.emit(this.selectedObjects);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['storageObjects']) {
      this.refreshList();
    }
  }

  ngOnDestroy(): void {
    this.formSub?.unsubscribe();
  }

  private initForm(): void {
    // Remove all controls from the formArray
    if (this.storageObjectsArray.controls.length) {
      this.storageObjectsArray.clear();
    }
    // Add the currently displayed controls
    this.storageObjects
      .map((storageObject: StorageObject) => {
        // Restore the checked status, ie if that was a refresh from a change in pagination
        const checked = (this._selected ?? []).some(o => o.objectName === storageObject.objectName);
        return this.buildFormGroup(
          storageObject,
          checked,
          this.displayedStorageObjects.includes(storageObject)
        );
      })
      .forEach((formGroup: FormGroup<SelectFileForm>) => {
        this.storageObjectsArray.push(formGroup);
      });

    // Init radio button storage form if it wasn't set yet
    if (!this.storageForm.get(this.name)) {
      this.storageForm.setControl(
        this.name,
        new FormControl(findFirst(this.storageObjects)?.objectName)
      );
    }
  }

  private initSelected(selected: StorageObject[]): void {
    if (this.multiple) {
      // multiple - Array initial values
      const selectedNames: string[] = selected.map(o => o.objectName);
      this.storageObjectsArray.controls.forEach((group: FormGroup<SelectFileForm>) => {
        const name: string | undefined = group.get('objectName')?.value;
        group.get('checked')?.patchValue(!!name && selectedNames.indexOf(name) > -1);
      });
    } else {
      // single - Radio buttons initial value
      const selectedName = findFirst(selected) || findFirst(this.storageObjects);
      this.storageForm.setControl(this.name, new FormControl(selectedName?.objectName));
    }
  }

  private buildFormGroup(
    storageObject: StorageObject,
    checked = false,
    visible = true
  ): FormGroup<SelectFileForm> {
    return this.formBuilder.group({
      checked, // Form control for the checked status
      visible, // Visible status / false if not in current page or doesn't match search
      objectName: storageObject.objectName || '', // Keep the name to help identify the storage object
      fileName: storageObject.fileName || '' // The name that will be displaying in the form
    }) as FormGroup;
  }

  refreshList(): void {
    // Resolve pagination, for matching results only
    this.displayedStorageObjects = this.storageObjects.slice(
      (this.currentPage - 1) * this.pageSize,
      (this.currentPage - 1) * this.pageSize + this.pageSize
    );
    this.total = this.storageObjects.length;
    // Reset the form
    this.initForm();
  }

  checkAll(event: Event): void {
    this.storageObjectsArray.controls.forEach((ctrl: FormGroup) => {
      ctrl.get('checked')?.patchValue((event.target as HTMLInputElement).checked);
    });
  }

  areAllChecked(): boolean {
    return (
      this.storageObjectsArray?.length > 0 &&
      this.storageObjectsArray.getRawValue().every(v => v.checked)
    );
  }
}
