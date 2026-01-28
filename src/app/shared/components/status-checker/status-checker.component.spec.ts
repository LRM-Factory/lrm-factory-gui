import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { StatusCheckerComponent } from './status-checker.component';
import { IStatusCheckerService, StatusCheckerService } from './status-checker.service';
import { of } from 'rxjs';
import { SimpleChange } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ProjectStatus } from '../../../core/model/status/project-status';
import { ProjectStage } from '../../../core/model/status/project-stage';
import { StageStatus } from '../../../core/model/status/stage-status';
import { StatusChecker } from './status-checker';
import { IStatus } from './status.interface';

describe('StatusCheckerComponent', () => {
  let component: StatusCheckerComponent;
  let fixture: ComponentFixture<StatusCheckerComponent>;
  let statusService: jasmine.SpyObj<IStatusCheckerService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusCheckerComponent],
      providers: [
        {
          provide: StatusCheckerService,
          useValue: jasmine.createSpyObj('StatusCheckerService', ['canRun'])
        }
      ]
    }).compileComponents();
    statusService = TestBed.inject(StatusCheckerService) as jasmine.SpyObj<IStatusCheckerService>;
    fixture = TestBed.createComponent(StatusCheckerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update status when onChanges is triggered', () => {
    expect(component.response).toBeUndefined();
    const response: StatusChecker = {
      allowed: false,
      description: 'Test allowed',
      initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE) as IStatus,
      requestedStatus: new ProjectStatus(
        ProjectStage.LOADING_FILES,
        StageStatus.IN_PROGRESS
      ) as IStatus
    };
    statusService.canRun.and.returnValue(of(response));
    component.identifier = 'ProjectABC';
    component.requestedStatus = new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE);
    spyOn(component.resultChange, 'emit');

    component.ngOnChanges({
      identifier: new SimpleChange(undefined, 'projectABC', false),
      requestedStatus: new SimpleChange(
        undefined,
        new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
        false
      )
    });
    fixture.detectChanges();

    expect(statusService.canRun).toHaveBeenCalledOnceWith(
      'ProjectABC',
      new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE)
    );
    expect(component.resultChange.emit).toHaveBeenCalledOnceWith(response);
    expect(component.response).toEqual(response);
    expect(
      fixture.debugElement.query(By.css('.checker-container')).nativeElement.innerText
    ).toEqual('Test allowed');
  });
  it('should not display the message if hideMessage is true and allowed is false', () => {
    // Given component has a define status change response and hideMessage is false
    expect(component.hideMessage).toBeUndefined();
    component.response = {
      allowed: false,
      description: 'Text is showing',
      initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE),
      requestedStatus: new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
    };
    fixture.detectChanges();
    expect(
      fixture.debugElement.query(By.css('.checker-container')).nativeElement.innerText
    ).toEqual('Text is showing');

    // When changing hideMessage to true
    component.hideMessage = true;
    fixture.detectChanges();

    // Then the message element should not be rendered
    expect(fixture.debugElement.query(By.css('.checker-container'))).toBeNull();
  });
  it('should not display the message if hideMessage is false and allowed is true', () => {
    // Given component has a define status change response and hideMessage is false
    expect(component.hideMessage).toBeUndefined();
    component.response = {
      allowed: false,
      description: 'Text is showing',
      initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE),
      requestedStatus: new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
    };
    fixture.detectChanges();
    expect(
      fixture.debugElement.query(By.css('.checker-container')).nativeElement.innerText
    ).toEqual('Text is showing');

    // When changing allowed to true
    component.response.allowed = true;
    fixture.detectChanges();

    // Then the message element should not be rendered
    expect(fixture.debugElement.query(By.css('.checker-container'))).toBeNull();
  });

  it('should call service only once if retryEveryMS is not defined', fakeAsync(() => {
    expect(component.refreshInterval).toBeUndefined();
    component.identifier = 'abc';
    component.requestedStatus = new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS);
    statusService.canRun.and.returnValue(
      of({
        allowed: true,
        description: 'Text is showing',
        initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE),
        requestedStatus: new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
      })
    );
    spyOn(component.resultChange, 'emit');

    component.ngOnChanges({
      identifier: new SimpleChange(undefined, 'projectABC', false),
      requestedStatus: new SimpleChange(
        undefined,
        new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
        false
      ),
      retryEveryMs: new SimpleChange(undefined, 30, false)
    });

    tick(100);

    expect(statusService.canRun).toHaveBeenCalledTimes(1);
    expect(component.resultChange.emit).toHaveBeenCalledTimes(1);
  }));

  it('should make an initial call and then repeat if retryEveryMs is defined', fakeAsync(() => {
    // Stubs
    spyOn(component.resultChange, 'emit');
    const response = {
      allowed: true,
      description: 'Text is showing',
      initialStatus: new ProjectStatus(ProjectStage.CREATED, StageStatus.DONE),
      requestedStatus: new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.IN_PROGRESS)
    };
    statusService.canRun.and.returnValue(of(response));
    // Given retryEveryMs is 10
    component.refreshInterval = 10;
    component.identifier = 'abc';
    component.requestedStatus = new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.IN_PROGRESS);
    component.ngOnChanges({
      identifier: new SimpleChange(undefined, 'projectABC', false),
      requestedStatus: new SimpleChange(
        undefined,
        new ProjectStatus(ProjectStage.EXPORT, StageStatus.DONE),
        false
      ),
      retryEveryMs: new SimpleChange(undefined, 30, false)
    });
    fixture.detectChanges();

    // After waiting 30 ms
    tick(30);
    // Force unsubscribe to close the timer's queue
    component.ngOnDestroy();

    // Then there should have been 4 calls and 4 emissions (initialization + 3)
    expect(statusService.canRun).toHaveBeenCalledTimes(4);
    expect(component.resultChange.emit).toHaveBeenCalledTimes(4);
  }));
});
