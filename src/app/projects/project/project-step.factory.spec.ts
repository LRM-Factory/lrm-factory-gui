import { ProjectStepFactory } from './project-step.factory';
import { Step } from '../../shared/components/stepper/step';
import { ProjectStage } from '../../core/model/status/project-stage';
import { StageStatus } from '../../core/model/status/stage-status';
import { ProjectStatusService } from '../../core/service/project-status.service';
import { ProjectStatus } from '../../core/model/status/project-status';
import { of } from 'rxjs';
import { StepStatus } from '../../shared/components/stepper/step-status';

describe('ProjectStepFactory test', () => {
  let factory: ProjectStepFactory;
  let statusService: jasmine.SpyObj<ProjectStatusService>;

  let status1: ProjectStatus;
  let status2: ProjectStatus;
  let status3: ProjectStatus;
  let status4: ProjectStatus;

  let projectStatuses: ProjectStatus[];

  beforeEach(() => {
    // Data
    status1 = new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE);
    status2 = new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.DONE);
    status3 = new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS);
    status4 = new ProjectStatus(ProjectStage.CONVERSION, undefined);

    projectStatuses = [status1, status2, status3, status4];

    // Service and factory
    statusService = jasmine.createSpyObj('ProjectStatusService', ['getProjectHistory']);
    factory = new ProjectStepFactory(statusService);
  });

  it('should instantiate', () => {
    expect(factory).toBeTruthy();
  });
  describe('Test getSteps', () => {
    it('should return the steps', done => {
      statusService.getProjectHistory.and.returnValue(of(projectStatuses));

      factory.getSteps('abc').subscribe((steps: Step[]) => {
        expect(steps.length).toEqual(4);
        expect(steps[0].name).toEqual('CREATED');
        expect(steps[0].getStatus()).toEqual(StepStatus.DONE);
        expect(steps[1].name).toEqual('LOADING_FILES');
        expect(steps[1].getStatus()).toEqual(StepStatus.DONE);
        expect(steps[2].name).toEqual('ANALYSIS');
        expect(steps[2].getStatus()).toEqual(StepStatus.IN_PROGRESS);
        expect(steps[3].name).toEqual('CONVERSION');
        expect(steps[3].getStatus()).toEqual(undefined);
        done();
      });
    });
  });
});
