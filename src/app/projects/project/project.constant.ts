import { ProjectStage } from '../../core/model/status/project-stage';
import { Step } from '../../shared/components/stepper/step';
import {
  faFileCirclePlus,
  faFileExport,
  faFileImport,
  faMagnifyingGlassChart,
  faMicrochip,
  faObjectUngroup,
  faUpload
} from '@fortawesome/free-solid-svg-icons';
import { StageStatus } from '../../core/model/status/stage-status';
import { StorageObjectType } from '../../core/model/storage/storage-object-type';
import { faShareFromSquare } from '@fortawesome/free-regular-svg-icons';

/**
 * Label, icon and status definitions for every existing project stage
 * to use in the stepper component
 */
export const ProjectStepDefinitions: Map<ProjectStage, Step> = new Map<ProjectStage, Step>()
  .set(ProjectStage.CREATED, new Step(ProjectStage.CREATED, 'Created', faFileCirclePlus))
  .set(
    ProjectStage.LOADING_FILES,
    new Step(
      ProjectStage.LOADING_FILES,
      'Load Objects',
      faUpload,
      new Map([
        [StageStatus.IN_PROGRESS, new Step(ProjectStage.LOADING_FILES, 'Loading Files', faUpload)],
        [StageStatus.DONE, new Step(ProjectStage.LOADING_FILES, 'Files Loaded', faUpload)],
        [StageStatus.ERROR, new Step(ProjectStage.LOADING_FILES, 'Loading Files Error', faUpload)]
      ])
    )
  )
  .set(
    ProjectStage.ANALYSIS,
    new Step(
      ProjectStage.ANALYSIS,
      'Analysis',
      faMagnifyingGlassChart,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.ANALYSIS, 'Analysis in progress', faMagnifyingGlassChart)
        ],
        [
          StageStatus.DONE,
          new Step(ProjectStage.ANALYSIS, 'Analysis done', faMagnifyingGlassChart)
        ],
        [
          StageStatus.ERROR,
          new Step(ProjectStage.ANALYSIS, 'Analysis error', faMagnifyingGlassChart)
        ]
      ])
    )
  )
  .set(
    ProjectStage.CONVERSION,
    new Step(
      ProjectStage.CONVERSION,
      'Conversion',
      faMicrochip,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.CONVERSION, 'Conversion in progress', faMicrochip)
        ],
        [StageStatus.DONE, new Step(ProjectStage.CONVERSION, 'Conversion done', faMicrochip)],
        [StageStatus.ERROR, new Step(ProjectStage.CONVERSION, 'Conversion Error', faMicrochip)]
      ])
    )
  )
  .set(
    ProjectStage.DEDUPLICATION,
    new Step(
      ProjectStage.DEDUPLICATION,
      'Deduplication',
      faObjectUngroup,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.DEDUPLICATION, 'Deduplication in progress', faObjectUngroup)
        ],
        [
          StageStatus.DONE,
          new Step(ProjectStage.DEDUPLICATION, 'Deduplication done', faObjectUngroup)
        ],
        [
          StageStatus.ERROR,
          new Step(ProjectStage.DEDUPLICATION, 'Deduplication Error', faObjectUngroup)
        ]
      ])
    )
  )
  .set(
    ProjectStage.EXPORT,
    new Step(
      ProjectStage.EXPORT,
      'Export',
      faFileExport,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.EXPORT, 'Export in progress', faFileExport)
        ],
        [StageStatus.DONE, new Step(ProjectStage.EXPORT, 'Export done', faFileExport)],
        [StageStatus.ERROR, new Step(ProjectStage.EXPORT, 'Export Error', faFileExport)]
      ])
    )
  )
  .set(
    ProjectStage.SYRTIS_IMPORT,
    new Step(
      ProjectStage.SYRTIS_IMPORT,
      'Syrtis Import',
      faFileImport,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.SYRTIS_IMPORT, 'Syrtis Import in progress', faFileImport)
        ],
        [
          StageStatus.DONE,
          new Step(ProjectStage.SYRTIS_IMPORT, 'Syrtis Import done', faFileImport)
        ],
        [
          StageStatus.ERROR,
          new Step(ProjectStage.SYRTIS_IMPORT, 'Syrtis Import Error', faFileImport)
        ]
      ])
    )
  )
  .set(
    ProjectStage.GRAPHDB_IMPORT,
    new Step(
      ProjectStage.GRAPHDB_IMPORT,
      'GraphDB Import',
      faShareFromSquare,
      new Map([
        [
          StageStatus.IN_PROGRESS,
          new Step(ProjectStage.GRAPHDB_IMPORT, 'GraphDB Import in progress', faShareFromSquare)
        ],
        [
          StageStatus.DONE,
          new Step(ProjectStage.GRAPHDB_IMPORT, 'GraphDB Import done', faShareFromSquare)
        ],
        [
          StageStatus.ERROR,
          new Step(ProjectStage.GRAPHDB_IMPORT, 'GraphDB Import Error', faShareFromSquare)
        ]
      ])
    )
  );

/**
 * Constants for naming the downloaded files according to the storage objects' type
 */
export const StorageObjectNames = new Map<StorageObjectType, string>()
  .set(StorageObjectType.SOURCES, 'sources')
  .set(StorageObjectType.CONFIGURATION_RULES, 'rules')
  .set(StorageObjectType.CONFIGURATION_INCOMING, 'incoming')
  .set(StorageObjectType.CONFIGURATION_OUTCOMING, 'outcoming')
  .set(StorageObjectType.RESULTS, 'results');
