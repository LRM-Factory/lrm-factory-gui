import { ProjectStatus } from './project-status';
import { ProjectStage } from './project-stage';
import { StageStatus } from './stage-status';

describe('Test Project status', () => {
  it('should instantiate', () => {
    const projectStatus: ProjectStatus = new ProjectStatus();

    expect(projectStatus).toBeTruthy();
    expect(projectStatus.stage).toEqual(ProjectStage.CREATED);
    expect(projectStatus.status).toBeUndefined();
    expect(projectStatus.active).toBeFalse();
  });
  it('should instantiate with parameters', () => {
    const projectStatus: ProjectStatus = new ProjectStatus(
      ProjectStage.CONVERSION,
      StageStatus.IN_PROGRESS
    );

    expect(projectStatus).toBeTruthy();
    expect(projectStatus.stage).toEqual(ProjectStage.CONVERSION);
    expect(projectStatus.status).toEqual(StageStatus.IN_PROGRESS);
    expect(projectStatus.active).toBeFalse();
  });
  it('should set and get', () => {
    const projectStatus: ProjectStatus = new ProjectStatus();
    projectStatus.identifier = 'abcd';
    projectStatus.stage = ProjectStage.DEDUPLICATION;
    projectStatus.status = StageStatus.ERROR;
    projectStatus.active = true;

    expect(projectStatus.identifier).toEqual('abcd');
    expect(projectStatus.stage).toEqual(ProjectStage.DEDUPLICATION);
    expect(projectStatus.status).toEqual(StageStatus.ERROR);
    expect(projectStatus.active).toBeTrue();
  });

  describe('Test compare', () => {
    it('should return true if statuses are alike', () => {
      const status1 = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE);
      status1.active = true;
      status1.identifier = 'abc';
      const status2 = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE);
      status2.identifier = 'bce';
      expect(ProjectStatus.compare(status1, status2)).toBeTrue();
      expect(
        ProjectStatus.compare(
          new ProjectStatus(ProjectStage.CONVERSION, null),
          new ProjectStatus(ProjectStage.CONVERSION, null)
        )
      ).toBeTrue();
    });
    it('should return false if StageStatuses are different', () => {
      const status1 = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.ERROR);
      const status2 = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE);
      expect(ProjectStatus.compare(status1, status2)).toBeFalse();
    });
    it('should return false if ProjectStages are different', () => {
      const status1 = new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.DONE);
      const status2 = new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE);
      expect(ProjectStatus.compare(status1, status2)).toBeFalse();
    });
    it('should return false if not defined', () => {
      expect(
        ProjectStatus.compare(
          new ProjectStatus(undefined, StageStatus.DONE),
          new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        )
      ).toBeFalse();
      expect(
        ProjectStatus.compare(
          new ProjectStatus(undefined, null),
          new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        )
      ).toBeFalse();
      expect(
        ProjectStatus.compare(
          new ProjectStatus(ProjectStage.CONVERSION, null),
          new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE)
        )
      ).toBeFalse();
      expect(
        ProjectStatus.compare(
          new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE),
          new ProjectStatus(undefined, StageStatus.DONE)
        )
      ).toBeFalse();
      expect(
        ProjectStatus.compare(
          new ProjectStatus(ProjectStage.CONVERSION, StageStatus.DONE),
          new ProjectStatus(ProjectStage.CONVERSION, null)
        )
      ).toBeFalse();
    });
  });
});
