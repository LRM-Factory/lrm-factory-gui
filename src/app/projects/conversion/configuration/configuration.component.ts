import { Component, Input, OnInit } from '@angular/core';
import { StorageObject } from '../../../core/model/storage/storage-object';
import { Project } from '../../../core/model/project/project';
import { ConversionSettings } from '../../../core/model/project/conversion-settings';
import { Com3tService } from '../../../core/service/com3t.service';
import { ConversionSettingsService } from '../../../core/service/conversion-settings.service';
import { catchError, finalize, Observable, of, switchMap } from 'rxjs';
import { StorageObjectService } from '../../../core/service/storage-object.service';
import { StorageObjectType } from '../../../core/model/storage/storage-object-type';
import { tap } from 'rxjs/operators';
import { buildMapperToStorageInfo, findStorageObject } from '../../../core/utils/file.utils';
import {
  areAllCollectionNotEmpty,
  findFirst,
  isOneCollectionNotEmpty
} from '../../../core/utils/collection.utils';
import { ToastService } from '../../../shared/toast/toast.service';
import {
  RUN_ANALYSIS_ERROR_MSG,
  TOAST_ANALYSIS_STARTED_MSG,
  TOAST_CONVERSION_SETTINGS_SAVED_MSG
} from '../../../core/message/message.constant';
import { ModalService } from '../../../shared/modals/modal.service';
import { StatusChangeHandler } from '../../../shared/components/status-checker/status-change-checker/status-change-handler';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { IStorageObjectInfo } from '../../../core/model/storage/storage-object-info.interface';
import { ObjectsDownload } from './configuration-files/objects-download';

@Component({
  selector: 'lrm-configuration',
  templateUrl: './configuration.component.html',
  styleUrls: ['./configuration.component.scss']
})
export class ConfigurationComponent extends StatusChangeHandler implements OnInit {
  readonly STORAGE_OBJECT_SOURCE_TYPE = StorageObjectType.SOURCES;
  readonly STORAGE_OBJECT_RULES_TYPE = StorageObjectType.CONFIGURATION_RULES;
  readonly STORAGE_OBJECT_INCOMING_TYPE = StorageObjectType.CONFIGURATION_INCOMING;
  readonly STORAGE_OBJECT_OUTCOMING_TYPE = StorageObjectType.CONFIGURATION_OUTCOMING;

  @Input()
  conversionSettings?: ConversionSettings;
  @Input()
  project?: Project;

  sourceStorageObjects: StorageObject[] = [];
  rulesStorageObjects: StorageObject[] = [];
  incomingStorageObjects: StorageObject[] = [];
  outcomingStorageObjects: StorageObject[] = [];

  selectedSourceStorageObjects: StorageObject[] = [];
  selectedRulesStorageObjects: StorageObject[] = [];
  selectedIncomingStorageObjects: StorageObject[] = [];
  selectedOutcomingStorageObjects: StorageObject[] = [];

  constructor(
    private readonly storageService: StorageObjectService,
    protected com3tService: Com3tService,
    protected conversionSettingsService: ConversionSettingsService,
    private readonly toastService: ToastService,
    private readonly modalService: ModalService
  ) {
    super(new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS));
  }

  ngOnInit(): void {
    this.loadAllStorageObjects();
  }

  private loadSelected(): void {
    this.selectedSourceStorageObjects = (this.conversionSettings?.sources ?? [])
      .map((name: string) => findStorageObject(this.sourceStorageObjects, name))
      .filter(Boolean) as StorageObject[];
    this.selectedRulesStorageObjects = this.resolveSelectedObject(
      this.rulesStorageObjects,
      this.conversionSettings?.rules
    );
    this.selectedIncomingStorageObjects = this.resolveSelectedObject(
      this.incomingStorageObjects,
      this.conversionSettings?.incoming
    );
    this.selectedOutcomingStorageObjects = this.resolveSelectedObject(
      this.outcomingStorageObjects,
      this.conversionSettings?.outcoming
    );
  }

  private resolveSelectedObject(
    objects?: StorageObject[],
    selectedName?: string | undefined
  ): StorageObject[] {
    const selectedObject = findStorageObject(objects, selectedName);
    return selectedObject ? [selectedObject] : [];
  }

  private loadAllStorageObjects(): void {
    this.loadStorageObjects(StorageObjectType.SOURCES)
      .pipe(
        tap((objects: StorageObject[]) => (this.sourceStorageObjects = objects)),
        switchMap(() => this.loadStorageObjects(StorageObjectType.CONFIGURATION_INCOMING)),
        tap((objects: StorageObject[]) => (this.incomingStorageObjects = objects)),
        switchMap(() => this.loadStorageObjects(StorageObjectType.CONFIGURATION_OUTCOMING)),
        tap((objects: StorageObject[]) => (this.outcomingStorageObjects = objects)),
        switchMap(() => this.loadStorageObjects(StorageObjectType.CONFIGURATION_RULES)),
        tap((objects: StorageObject[]) => (this.rulesStorageObjects = objects)),
        // Once the storage objects have been fetched, load the selected objects
        tap(() => this.loadSelected())
      )
      .subscribe();
  }

  selectSourceStorageObjects(storageObjects: StorageObject[]): void {
    // Check if new value is not empty while current value is, to prevent an unnecessary value changed detection after view init
    if (isOneCollectionNotEmpty(storageObjects, this.selectedSourceStorageObjects)) {
      this.selectedSourceStorageObjects = storageObjects;
    }
  }

  selectRulesStorageObjects(storageObjects: StorageObject[]): void {
    if (isOneCollectionNotEmpty(storageObjects, this.selectedRulesStorageObjects)) {
      this.selectedRulesStorageObjects = storageObjects;
    }
  }

  selectIncomingStorageObjects(storageObjects: StorageObject[]): void {
    if (isOneCollectionNotEmpty(storageObjects, this.selectedIncomingStorageObjects)) {
      this.selectedIncomingStorageObjects = storageObjects;
    }
  }

  selectOutcomingStorageObjects(storageObjects: StorageObject[]): void {
    if (isOneCollectionNotEmpty(storageObjects, this.selectedOutcomingStorageObjects)) {
      this.selectedOutcomingStorageObjects = storageObjects;
    }
  }

  runAnalysis(): void {
    if (this.conversionSettings) {
      const nextConversionSettings = new ConversionSettings(
        this.conversionSettings.identifier,
        this.conversionSettings.projectId,
        this.selectedSourceStorageObjects.map(storageObject => storageObject.objectName),
        findFirst(this.selectedRulesStorageObjects)?.objectName,
        findFirst(this.selectedIncomingStorageObjects)?.objectName,
        findFirst(this.selectedOutcomingStorageObjects)?.objectName
      );

      this.conversionSettingsService
        .save(nextConversionSettings)
        .pipe(
          tap(() => this.toastService.success(TOAST_CONVERSION_SETTINGS_SAVED_MSG)),
          switchMap((cs: ConversionSettings) => this.com3tService.runAnalysis(cs.projectId)),
          tap(() => {
            this.conversionSettings = nextConversionSettings;
            this.toastService.success(TOAST_ANALYSIS_STARTED_MSG);
          }),
          catchError(err => {
            this.modalService.error(RUN_ANALYSIS_ERROR_MSG, err);
            return of({});
          })
        )
        .subscribe();
    }
  }

  download(downloadEvent: ObjectsDownload, storageObjectType: StorageObjectType): void {
    const { files, onComplete } = downloadEvent;
    // For now only single downloads are processed
    if (this.project?.identifier && files.length > 0) {
      let obs: Observable<unknown>;
      const downloadInfo: IStorageObjectInfo[] = files.map(
        buildMapperToStorageInfo(this.project.identifier, storageObjectType)
      );
      if (files.length === 1) {
        obs = this.storageService.downloadOne(downloadInfo[0]);
      } else {
        const fileNames: string[] = files.map(f => f.objectName);
        obs = this.storageService.downloadMulti(
          this.project.identifier,
          fileNames,
          storageObjectType
        );
      }
      // Call the callback to reset the download state of the children components
      // there should not be any error at this point, but catch just in case
      obs
        .pipe(
          catchError(() => of(undefined)),
          finalize(() => onComplete())
        )
        .subscribe();
    }
  }

  override canChangeStatus(): boolean {
    return (
      super.canChangeStatus() &&
      areAllCollectionNotEmpty(
        this.selectedSourceStorageObjects,
        this.selectedRulesStorageObjects,
        this.selectedIncomingStorageObjects,
        this.selectedOutcomingStorageObjects
      )
    );
  }

  private loadStorageObjects(type: StorageObjectType): Observable<StorageObject[]> {
    return this.project?.identifier
      ? this.storageService.list(this.project.identifier, type)
      : of([]);
  }
}
