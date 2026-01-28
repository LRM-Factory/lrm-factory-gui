/**
 * Status steps for the projects, to display in the stepper
 */
export enum ProjectStage {
  CREATED = 'CREATED',
  LOADING_FILES = 'LOADING_FILES',
  ANALYSIS = 'ANALYSIS',
  CONVERSION = 'CONVERSION',
  DEDUPLICATION = 'DEDUPLICATION',
  EXPORT = 'EXPORT',
  SYRTIS_IMPORT = 'SYRTIS_IMPORT',
  GRAPHDB_IMPORT = 'GRAPHDB_IMPORT'
}
