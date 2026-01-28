import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateProjectComponent } from './create-project.component';
import { mockService } from '../../../testing/utils/test.utils';
import { ProjectService } from '../../core/service/project.service';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { CommonModule, Location } from '@angular/common';
import { of, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { Project } from '../../core/model/project/project';
import { SpyLocation } from '@angular/common/testing';
import { NavbarComponent } from '../../navbar/navbar.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalService } from '../../shared/modals/modal.service';
import {
  CREATE_PROJECT_ERROR_MSG,
  SAVE_PROJECT_ERROR_MSG,
  TOAST_PROJECT_CREATED,
  TOAST_PROJECT_SAVED
} from '../../core/message/message.constant';
import { ToastService } from '../../shared/toast/toast.service';

describe('CreateProjectComponent', () => {
  let component: CreateProjectComponent;
  let fixture: ComponentFixture<CreateProjectComponent>;

  let projectService: jasmine.SpyObj<ProjectService>;
  let modalService: jasmine.SpyObj<ModalService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let router: Router;
  let location: SpyLocation;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        CommonModule,
        RouterTestingModule,
        NavbarComponent
      ],
      declarations: [CreateProjectComponent],
      providers: [
        mockService(ProjectService, 'ProductService', ['create', 'save']),
        { provide: Location, useClass: SpyLocation },
        mockService(ModalService, 'ModalService', ['error']),
        mockService(ToastService, 'ToastService', ['success'])
      ]
    });
    projectService = TestBed.inject(ProjectService) as jasmine.SpyObj<ProjectService>;
    projectService.create.and.returnValue(of(new Project()));

    modalService = TestBed.inject(ModalService) as jasmine.SpyObj<ModalService>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;

    router = TestBed.inject<Router>(Router);
    spyOn(router, 'navigate');

    location = TestBed.inject(Location) as SpyLocation;

    fixture = TestBed.createComponent(CreateProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Test initialisation', () => {
    it('should create the component', done => {
      expect(component).toBeTruthy();

      fixture.whenStable().then(() => {
        const ngForm: NgForm = getForm();
        expect(ngForm).toBeDefined();
        expect(ngForm.form.pristine).toBeTrue();
        expect(ngForm.form.valid).toBeFalse();
        expect(ngForm.form.get('name')).toBeTruthy();
        expect(ngForm.form.get('name')?.value).toEqual('');

        fixture.detectChanges();

        const submitButton = getSubmitButton();
        expect(submitButton.nativeElement.disabled).toBeTruthy();
        expect(component.isEdition).toBeFalse();

        done();
      });
    });
  });

  describe('Runtime', () => {
    describe('Test new project creation', () => {
      it('Should create a new project', waitForAsync(async () => {
        // Wait for the component to be ready
        await fixture.whenStable();

        const ngForm: NgForm = getForm();

        // Given project form was filled
        ngForm.form.get('name')?.setValue('TestProjectCreation');

        const submitButton = getSubmitButton();
        expect(submitButton.nativeElement.disabled).toBeFalse();

        // When submitting the form
        submitButton.nativeElement.click();

        // Then the service should have been called with the component project updated,
        expect(component.project.name).toEqual('TestProjectCreation');
        expect(projectService.create).toHaveBeenCalledWith(component.project);
        expect(projectService.save).toHaveBeenCalledTimes(0);
        // And the router should have been called with the route /projects
        expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_PROJECT_CREATED);
        expect(router.navigate).toHaveBeenCalledWith(['/projects']);
      }));
    });
    it('should handle http errors when creating a new project', () => {
      // Given the create request throws an error
      const error = { message: 'Create project error' } as HttpErrorResponse;
      projectService.create.and.returnValue(throwError(() => error));

      // When creating a project
      component.createProject();

      // Then the error modal should be shown
      expect(modalService.error).toHaveBeenCalledOnceWith(CREATE_PROJECT_ERROR_MSG, error);
      expect(router.navigate).not.toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalled();
    });

    it('Should return to previous page if cancel button was clicked', waitForAsync(async () => {
      spyOn(location, 'back');

      getCancelButton().nativeElement.click();

      expect(location.back).toHaveBeenCalledTimes(1);
    }));

    describe('Test isEdition', () => {
      it('Should return false if project is new', () => {
        // Given project has no identifier yet
        expect(component.project.identifier).toBeFalsy();

        // When getting isEdition
        const isEdition = component.isEdition;

        // Then it should be false
        expect(isEdition).toBeFalse();
      });
      it('Should return true if project is not new', () => {
        // Given project has an identifier
        component.project.identifier = 'MYId';

        // When getting isEdition
        const isEdition = component.isEdition;

        // Then it should be true
        expect(isEdition).toBeTrue();
      });
    });

    describe('Test getTitle()', () => {
      it('Should return the creation title', () => {
        // Given we are in creation mode
        expect(component.isEdition).toBeFalse();

        // When requesting the title
        const title = component.getTitle();

        // Then the title should be the creation one
        expect(title).toEqual('Create a new project');
      });
      it('Should return the creation title', () => {
        // Given we are in edition mode
        component.project.identifier = 'ID1';

        // When requesting the title
        const title = component.getTitle();

        // Then the title should be the edition one
        expect(title).toEqual('Update the project');
      });
    });

    describe('Test editing a project', () => {
      it('Should update the project on submit', waitForAsync(async () => {
        // Given current project is not new
        component.project.identifier = 'ID1';

        await fixture.whenStable();

        const ngForm: NgForm = getForm();
        const submitButton = getSubmitButton();

        projectService.save.and.returnValue(of(component.project));

        // And project form was filled
        ngForm.form.get('name')?.setValue('TestUpdatingProject');
        expect(submitButton.nativeElement.disabled).toBeFalse();

        // When submitting the form
        submitButton.nativeElement.click();

        // Then we save web point should have been called, and not create
        expect(projectService.save).toHaveBeenCalledWith(component.project);
        expect(projectService.create).toHaveBeenCalledTimes(0);
        expect(modalService.error).toHaveBeenCalledTimes(0);

        expect(toastService.success).toHaveBeenCalledOnceWith(TOAST_PROJECT_SAVED);
        expect(router.navigate).toHaveBeenCalledWith(['/projects/view/ID1/summary']);
      }));
      it('Should display the error modal on http error', () => {
        expect(component.project).toBeTruthy();
        const error = { message: 'Error on saving ' } as HttpErrorResponse;
        projectService.save.and.returnValue(throwError(() => error));

        component.save();

        expect(toastService.success).not.toHaveBeenCalled();
        expect(router.navigate).not.toHaveBeenCalled();
        expect(modalService.error).toHaveBeenCalledOnceWith(SAVE_PROJECT_ERROR_MSG, error);
      });
    });
  });

  const getForm = (formSelector = 'form'): NgForm => {
    const formDebugElement = fixture.debugElement.query(By.css(formSelector));
    return formDebugElement.injector.get(NgForm);
  };

  const getSubmitButton = () => fixture.debugElement.query(By.css('button[type=submit]'));
  const getCancelButton = () => fixture.debugElement.query(By.css('#cancel-btn'));
});
