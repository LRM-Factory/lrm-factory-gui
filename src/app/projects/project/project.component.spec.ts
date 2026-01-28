import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';

import { ProjectComponent } from './project.component';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { NavbarComponent } from '../../navbar/navbar.component';
import { NgIf } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { ProjectService } from '../../core/service/project.service';
import { ProjectResolver } from '../resolvers/project.resolver';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { mockService } from '../../../testing/utils/test.utils';
import { Router } from '@angular/router';
import { catchError, finalize, of, throwError } from 'rxjs';
import { Project } from '../../core/model/project/project';
import { StepperComponent } from '../../shared/components/stepper/stepper.component';
import { Job } from '../../core/model/job/job';
import { generateJobs } from '../../../testing/utils/projects-test.utils';
import { DebugElement } from '@angular/core';
import { ModalService } from '../../shared/modals/modal.service';
import {
  CONFIRM_DELETE_PROJECT_MSG,
  DELETE_PROJECT_ERROR_MSG,
  TOAST_PROJECT_DELETED
} from '../../core/message/message.constant';
import { ToastService } from '../../shared/toast/toast.service';
import { ProjectStatus } from '../../core/model/status/project-status';
import { ProjectStage } from '../../core/model/status/project-stage';
import { StageStatus } from '../../core/model/status/stage-status';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { ProjectReportService } from '../../core/service/project-report.service';
import { StorageObjectUrl } from '../../core/model/storage/storage-object-url';

describe('Test ProjectComponent', () => {
  let component: ProjectComponent;
  let fixture: ComponentFixture<ProjectComponent>;

  let router: Router;
  let projectService: jasmine.SpyObj<ProjectService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let projectReportService: jasmine.SpyObj<ProjectReportService>;

  let project: Project;

  beforeEach(() => {
    project = new Project(undefined);
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NgbModalModule,
        NavbarComponent,
        NgIf,
        StepperComponent,
        FaIconComponent,
        RouterTestingModule.withRoutes(
          [
            {
              path: 'view/:projectId',
              component: ProjectComponent,
              data: {
                breadcrumb: {
                  alias: 'projectName'
                }
              },
              resolve: {
                project: ProjectResolver
              }
            },
            {
              path: 'view',
              component: ProjectComponent
            },
            {
              path: '**',
              component: ProjectComponent,
              pathMatch: 'full'
            }
          ],
          { bindToComponentInputs: true }
        )
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        mockService(ProjectService, 'ProjectService', ['delete']),
        mockService(ProjectReportService, 'ProjectReportService', ['generateReport']),
        mockService(ModalService, 'ModalService', ['confirm', 'error']),
        mockService(ToastService, 'ToastService', ['success'])
      ],
      declarations: [ProjectComponent]
    });

    router = TestBed.inject(Router);
    projectService = TestBed.inject(ProjectService) as jasmine.SpyObj<ProjectService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    projectReportService = TestBed.inject(
      ProjectReportService
    ) as jasmine.SpyObj<ProjectReportService>;
  });

  const createComponent = (name?: string, status?: ProjectStatus, jobs: Job[] = []) => {
    fixture = TestBed.createComponent(ProjectComponent);
    component = fixture.componentInstance;
    project.name = name as string;
    if (status) {
      project.status = status;
    }
    component.project = project;
    component.jobs = jobs;
    fixture.detectChanges();
  };

  it('should create', () => {
    createComponent('Project1');
    expect(component).toBeTruthy();
  });

  it('should copy identifier', done => {
    createComponent('Project1');
    project.identifier = '54ec3f66-ff6b-46cd-9b6d-b1e3b1921879';

    // mock clipboard
    const writeText = jasmine.createSpy('writeText').and.returnValue(Promise.resolve());
    const readText = jasmine
      .createSpy('readText')
      .and.returnValue(Promise.resolve(project.identifier));
    navigator.clipboard.writeText = writeText;
    navigator.clipboard.readText = readText;

    component.copyToClipboard();
    done();

    expectAsync(navigator.clipboard.readText()).toBeResolvedTo(
      '54ec3f66-ff6b-46cd-9b6d-b1e3b1921879'
    );
  });

  it('should init with given project', () => {
    createComponent('Project1', new ProjectStatus(ProjectStage.LOADING_FILES, StageStatus.DONE));
    expect(component).toBeTruthy();
  });

  it('should init with 5 Steps if project status is DEDUPLICATION', () => {
    createComponent(
      'Project1',
      new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.IN_PROGRESS)
    );
    expect(component).toBeTruthy();
  });

  describe('Runtime', () => {
    beforeEach(() => {
      createComponent('Project1');
    });

    describe('Test Get report', () => {
      it('should call the webservice when the button is clicked', () => {
        component.project.identifier = 'projectId1';
        projectReportService.generateReport.and.returnValue(
          of(new StorageObjectUrl('http://ok.com'))
        );
        // When we click the edit button
        const editButton = fixture.debugElement.query(By.css('#reportProjectButton'));
        editButton.nativeElement.click();

        expect(projectReportService.generateReport).toHaveBeenCalledOnceWith(
          'projectId1',
          'projectReport'
        );
      });
    });

    describe('Test editProject', () => {
      it('should trigger the router to the edit page', () => {
        // Given we have a project with an id
        component.project.identifier = 'ID1';
        spyOn(router, 'navigate');

        // When we click the edit button
        const editButton = fixture.debugElement.query(By.css('#editProjectButton'));
        editButton.nativeElement.click();

        // Then the router must have been called to go to the edit page
        expect(router.navigate).toHaveBeenCalledWith([
          `/projects/edit/${component.project.identifier}`
        ]);
      });
      it('should NOT trigger the router to the edit page if project has no identifier', () => {
        // Given we have a project with NO id
        expect(component.project.identifier).toBeFalsy();
        spyOn(router, 'navigate');

        // When we click the edit button
        const editButton = fixture.debugElement.query(By.css('#editProjectButton'));
        editButton.nativeElement.click();

        // Then the router must have been called to go to the edit page
        expect(router.navigate).not.toHaveBeenCalled();
      });
    });

    describe('Test confirmAndDeleteProject', () => {
      it('Should trigger the confirmation modal if project identifier is defined', () => {
        // Given we have a project with a valid id
        component.project.identifier = 'ID1';

        // When we click the delete button
        const deleteButton = fixture.debugElement.query(By.css('#deleteProjectButton'));
        deleteButton.nativeElement.click();

        // Then modal service should not have been called
        expect(modalService.confirm).toHaveBeenCalledWith(
          CONFIRM_DELETE_PROJECT_MSG,
          jasmine.anything()
        );
      });
      it('Should not trigger the confirmation modal if project identifier is not defined', () => {
        // Given we have a project with NO id
        expect(component.project.identifier).toBeFalsy();

        // When we click the delete button
        const deleteButton = fixture.debugElement.query(By.css('#deleteProjectButton'));
        deleteButton.nativeElement.click();

        // Then modal service should not have been called
        expect(modalService.confirm).not.toHaveBeenCalled();
      });
    });

    describe('Test deleteProject', () => {
      it('Should call delete if project has an identifier', fakeAsync(() => {
        // Give project has an identifier
        component.project.identifier = 'ID1';
        spyOn(router, 'navigate');
        projectService.delete.and.returnValue(of(undefined));

        // When calling delete
        component
          .deleteProject()
          .pipe(
            finalize(() => {
              // Then service delete must have been called and router should go to projects
              expect(projectService.delete).toHaveBeenCalledWith('ID1');
              expect(router.navigate).toHaveBeenCalledWith(['/projects']);
              expect(toastService.success).toHaveBeenCalledWith(TOAST_PROJECT_DELETED);
            }),
            catchError(() => {
              fail();
              return of();
            })
          )
          .subscribe();
      }));

      it('Should not call delete if project id is not defined', waitForAsync(() => {
        // Given Project identifier is not defined
        expect(component.project.identifier).toBeFalsy();
        spyOn(router, 'navigate');

        // When calling delete
        projectService.delete.and.returnValue(of(undefined));
        component.deleteProject().subscribe({
          next: () => {
            expect(projectService.delete).not.toHaveBeenCalled();
            expect(router.navigate).not.toHaveBeenCalled();
            expect(toastService.success).not.toHaveBeenCalled();
          },
          error: () => {
            fail();
          }
        });
      }));
      it('Should display the error modal if an error occurred', (done: DoneFn) => {
        // Given delete call gone bad
        const error = { message: 'Delete error' } as HttpErrorResponse;
        projectService.delete.and.returnValue(throwError(() => error));
        component.project.identifier = 'ID1';
        spyOn(router, 'navigate');

        // When calling delete
        component.deleteProject().subscribe({
          next: () => {
            expect(modalService.error).toHaveBeenCalledOnceWith(DELETE_PROJECT_ERROR_MSG, error);
            expect(router.navigate).not.toHaveBeenCalled();
            expect(toastService.success).not.toHaveBeenCalled();
            done();
          },
          error: () => {
            fail();
          }
        });
      });
    });
    describe('Test Jobs section', () => {
      it('Should display all jobs', () => {
        // Given there are 5 jobs on the current project
        const jobs: Job[] = generateJobs(5, 'projectWithJobs');
        createComponent('Project With Jobs', undefined, jobs);

        // When rendering the component

        // There should be 5 rows in the table of jobs with 6 columns
        const rows = fixture.debugElement.queryAll(By.css('#table_jobs tbody tr'));
        expect(rows.length).toEqual(5);
        rows.forEach((row: DebugElement, index: number) => {
          const tds = row.queryAll(By.css('td'));
          expect(tds.length).toEqual(6);
          expect(tds[0].nativeElement.innerText).toEqual(`My job ${index}`);
        });
      });

      it('should display the empty message', () => {
        // Given there are no jobs for this project
        expect(component.jobs).toHaveSize(0);

        // When rendering the component

        // There should be only one row with the empty message
        const rows = fixture.debugElement.queryAll(By.css('#table_jobs tbody tr'));
        expect(rows).toHaveSize(1);
        expect(rows[0].nativeElement.innerText).toEqual('No jobs yet');
      });
    });
  });
});
