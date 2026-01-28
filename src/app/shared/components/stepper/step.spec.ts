import { Step } from './step';
import {
  faArrowUpFromGroundWater,
  faCaretUp,
  faFolderClosed,
  faHouseTsunami,
  faScrewdriver
} from '@fortawesome/free-solid-svg-icons';
import { StepStatus } from './step-status';

describe('Test Step', () => {
  let step2Done: Step;
  let step2InProgress: Step;
  let step2Error: Step;

  beforeEach(() => {
    step2Done = new Step('Step2Done', 'Step 2 done', faCaretUp);
    step2InProgress = new Step('Step2InProgress', 'Step 2 in progress', faScrewdriver);
    step2Error = new Step('Step2Error', 'Step 2 Error', faFolderClosed);
  });

  it('Should instantiate', () => {
    const step = new Step(
      'StepTest',
      'STEP TEST',
      faArrowUpFromGroundWater,
      new Map([
        [StepStatus.IN_PROGRESS, step2InProgress],
        [StepStatus.DONE, step2Done],
        [StepStatus.ERROR, step2Error]
      ]),
      StepStatus.IN_PROGRESS
    );
    expect(step).toBeTruthy();
    expect(step.name).toEqual('StepTest');
    expect(step.label).toEqual('STEP TEST');
    expect(step.icon).toEqual(faArrowUpFromGroundWater);
    expect(step.isActive()).toBeFalse();
    expect(step.overrides).toEqual(
      new Map([
        [StepStatus.IN_PROGRESS, step2InProgress],
        [StepStatus.DONE, step2Done],
        [StepStatus.ERROR, step2Error]
      ])
    );
    expect(step.status).toEqual(StepStatus.IN_PROGRESS);
  });

  it('Should get and set', () => {
    const step = new Step('StepTest', 'STEP TEST', faArrowUpFromGroundWater);
    step.icon = faHouseTsunami;
    step.name = 'abc';
    step.label = 'AB CD';
    step.overrides = new Map([[StepStatus.IN_PROGRESS, step2InProgress]]);
    step.setStatus(StepStatus.ERROR);
    step.setActive(true);

    expect(step.name).toEqual('abc');
    expect(step.label).toEqual('AB CD');
    expect(step.icon).toEqual(faHouseTsunami);
    expect(step.overrides).toEqual(new Map([[StepStatus.IN_PROGRESS, step2InProgress]]));
    expect(step.getStatus()).toEqual(StepStatus.ERROR);
    expect(step.isActive()).toBeTrue();
  });

  it('it should return the associate step for the given status or this', () => {
    const step = new Step(
      'StepTest',
      'STEP TEST',
      faArrowUpFromGroundWater,
      new Map([
        [StepStatus.IN_PROGRESS, step2InProgress],
        [StepStatus.DONE, step2Done],
        [StepStatus.ERROR, step2Error]
      ]),
      StepStatus.IN_PROGRESS
    );

    expect(step.getOverrideByStatus(StepStatus.IN_PROGRESS)).toEqual(step2InProgress);
    expect(step.getOverrideByStatus(StepStatus.DONE)).toEqual(step2Done);
    expect(step.getOverrideByStatus(StepStatus.ERROR)).toEqual(step2Error);
    expect(step.getOverrideByStatus('abc')).toEqual(step);
    expect(step.getOverrideByStatus(undefined as unknown as string)).toEqual(step);
  });
});
