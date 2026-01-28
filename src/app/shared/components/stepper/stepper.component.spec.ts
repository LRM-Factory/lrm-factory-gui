import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StepperComponent } from './stepper.component';
import { Step } from './step';
import {
  faBorderAll,
  faCookieBite,
  faDesktop,
  faMagnifyingGlassChart
} from '@fortawesome/free-solid-svg-icons';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';
import { elementHasClass } from '../../../../testing/utils/test.utils';
import { IStepFactory, StepFactory } from './step-factory.interface';
import { of } from 'rxjs';
import { StepStatus } from './step-status';

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;
  let stepFactory: jasmine.SpyObj<IStepFactory>;

  let steps: Step[];

  let step1: Step;
  let step2: Step;
  let step3: Step;
  let step4: Step;

  beforeEach(() => {
    step1 = new Step(ProjectStage.CREATED, 'Created', faBorderAll);
    step1.setStatus(StepStatus.DONE);
    step2 = new Step(ProjectStage.LOADING_FILES, 'Load Object', faCookieBite);
    step2.setStatus(StepStatus.DONE);
    step3 = new Step(ProjectStage.ANALYSIS, 'Analysis', faMagnifyingGlassChart);
    step3.setStatus(StepStatus.DONE);
    step4 = new Step(ProjectStage.CONVERSION, 'Conversion', faDesktop);
    step4.setStatus(StepStatus.IN_PROGRESS);

    step2.setActive(true);

    steps = [step1, step2, step3, step4];
  });

  const getActiveStepElement = (): DebugElement =>
    fixture.debugElement.query(By.css('.step-container .step.active-step'));

  const expectIcon = (debugElement: DebugElement, expectedClassName: string): DebugElement => {
    const iconElement = debugElement.query(By.css('fa-icon svg'));
    expect(elementHasClass(iconElement, expectedClassName)).toBeTrue();
    return iconElement;
  };

  const expectLabel = (debugElement: DebugElement, expectedLabel: string): DebugElement => {
    const labelElement = debugElement.query(By.css('.status-tag'));
    expect(labelElement.nativeElement.innerText).toEqual(expectedLabel);
    return labelElement;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StepperComponent],
      providers: [
        { provide: StepFactory, useValue: jasmine.createSpyObj('StepFactory', ['getSteps']) }
      ]
    });

    stepFactory = TestBed.inject(StepFactory) as jasmine.SpyObj<IStepFactory>;

    stepFactory.getSteps.and.returnValue(of(steps));

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(typeof stepFactory.getSteps).toEqual('function');
  });

  describe('Test active step', () => {
    it('Should set the active step', () => {
      // Given we're after initialization and active step is the second one in the array
      const steps: DebugElement[] = fixture.debugElement.queryAll(By.css('.step-container .step'));
      expect(steps.length).toEqual(4);
      const activeStep: DebugElement = getActiveStepElement();
      expect(steps.indexOf(activeStep)).toEqual(1);
      expectIcon(activeStep, 'fa-cookie-bite');
      expectLabel(activeStep, 'Load Object');
    });
  });

  describe('Test isActive', () => {
    it('should return true if step is active', () => {
      step2.setStatus(StepStatus.DONE);
      step2.setActive(true);
      expect(component.isActive(step2)).toBeTrue();
    });
    it('should return true if step is IN_PROGRESS', () => {
      step2.setStatus(StepStatus.IN_PROGRESS);
      step2.setActive(false);
      expect(component.isActive(step2)).toBeTrue();
    });
    it('should return false if step is NOT in progress and not active', () => {
      step2.setStatus(StepStatus.DONE);
      step2.setActive(false);
      expect(component.isActive(step2)).toBeFalse();
    });
  });

  describe('Test isInProgress', () => {
    it('should test if status is in progress', () => {
      expect(component.isInProgress(step1)).toBeFalse();
      expect(component.isInProgress(step2)).toBeFalse();
      expect(component.isInProgress(step3)).toBeFalse();
      const step = new Step('abc', 'ABC', faDesktop);
      step.setStatus(StepStatus.IN_PROGRESS);
      expect(component.isInProgress(step)).toBeTrue();
    });
  });

  describe('Test isDone', () => {
    it('should test if status is Done', () => {
      expect(component.isDone(step1)).toBeTrue();
      expect(component.isDone(step2)).toBeTrue();
      expect(component.isDone(step3)).toBeTrue();
      expect(component.isDone(step4)).toBeFalse();
    });
  });

  describe('Test isError', () => {
    it('should test if status is Error', () => {
      expect(component.isError(step3)).toBeFalse();
      step4.setStatus(StepStatus.ERROR);
      expect(component.isError(step4)).toBeTrue();
    });
  });
});
