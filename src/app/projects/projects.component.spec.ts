import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectsComponent } from './projects.component';
import { ProjectService } from '../core/service/project.service';
import { mockService } from '../../testing/utils/test.utils';
import { Project } from '../core/model/project/project';
import { NavbarComponent } from '../navbar/navbar.component';
import { NgbModal, NgbModalRef, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { of, throwError } from 'rxjs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { generateProjects } from '../../testing/utils/projects-test.utils';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { RouterTestingModule } from '@angular/router/testing';
import { SimpleConfirmModalComponent } from '../shared/modals/simple-confirm-modal/simple-confirm-modal.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { StepperComponent } from '../shared/components/stepper/stepper.component';
import { ModalService } from '../shared/modals/modal.service';
import { HttpErrorResponse } from '@angular/common/http';
import { DELETE_PROJECT_ERROR_MSG } from '../core/message/message.constant';
import { ProjectStatus } from '../core/model/status/project-status';
import { ProjectStage } from '../core/model/status/project-stage';
import { StageStatus } from '../core/model/status/stage-status';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let service: jasmine.SpyObj<ProjectService>;
  let ngbModal: NgbModal;
  let modalService: ModalService;

  // Data
  let project1: Project;
  let project2: Project;
  let project3: Project;
  let projects: Project[] = [];

  beforeEach(() => {
    project1 = new Project('p1', 'First');
    project2 = new Project(
      'p2',
      'Second',
      new ProjectStatus(ProjectStage.ANALYSIS, StageStatus.DONE)
    );
    project3 = new Project(
      'p3',
      'Third',
      new ProjectStatus(ProjectStage.DEDUPLICATION, StageStatus.IN_PROGRESS),
      'https://tad.fr'
    );
    projects = [project1, project2, project3];
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NavbarComponent,
        NgbTypeaheadModule,
        PaginationComponent,
        ReactiveFormsModule,
        FormsModule,
        FontAwesomeModule,
        RouterTestingModule,
        SimpleConfirmModalComponent,
        StepperComponent
      ],
      declarations: [ProjectsComponent],
      providers: [mockService(ProjectService, 'ProjectService', ['all', 'delete']), ModalService]
    });
    service = TestBed.inject<ProjectService>(ProjectService) as jasmine.SpyObj<ProjectService>;
    ngbModal = TestBed.inject<NgbModal>(NgbModal);
    modalService = TestBed.inject(ModalService);
    service.all.and.returnValue(of(projects));
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.projects).toEqual(projects);
    expect(component.total).toEqual(3);
  });

  describe('Test search', () => {
    it('should return projects with matching names', () => {
      // Given one of the project is named "first"

      // When calling search with the search term "fir"
      const searchResults: Project[] = component.search('fir');

      // Then it should only return the first project
      expect(searchResults).toEqual([project1]);
      // Same if 2 projects match
      expect(component.search('ir')).toEqual([project1, project3]);
    });

    it('should return projects with matching Statuses', () => {
      expect(component.search('cre')).toEqual([project1]);
      expect(component.search('ded')).toEqual([project3]);
      expect(component.search('prog')).toEqual([project3]);
      expect(component.search('done')).toEqual([project2]);
    });

    it('should return all projects if no search term', () => {
      expect(component.search('')).toEqual(projects);
      expect(component.search('  ')).toEqual(projects);
      expect(component.search(undefined as unknown as string)).toEqual(projects);
    });
  });

  describe('Test refreshList method', () => {
    it('should refresh after a search', () => {
      // Given a component has 20 elements
      component.projects = generateProjects(20);

      // When calling refreshList
      component.refreshList();

      // Then total number of page should be set to 20
      expect(component.total).toEqual(20);
      // And filtered projects should be the 10th first projects (current pageSize)
      expect(component.filteredProjects).toEqual(component.projects.slice(0, component.pageSize));
    });

    it('should refresh after changing the pageSize', async () => {
      // Given a component has 20 elements
      component.projects = generateProjects(20);
      expect(component.pageSize).toEqual(10);

      // When changing the page size to 5
      const paginationComponent = fixture.debugElement.query(By.directive(PaginationComponent));
      paginationComponent.componentInstance.pageSizeChange.emit(5);
      paginationComponent.componentInstance.paginationChange.emit({ page: 1, pageSize: 5 });
      // Then total number of page should be set to 5
      expect(component.pageSize).toEqual(5);
      expect(component.currentPage).toEqual(1);
      // And filtered projects should be the 20th first projects (current pageSize)
      expect(component.filteredProjects).toEqual(component.projects.slice(0, 5));
    });

    it('should refresh after going to second page', async () => {
      // Given a component has 20 elements
      component.projects = generateProjects(20);
      expect(component.currentPage).toEqual(1);
      expect(component.pageSize).toEqual(10);

      // When going to the next page - 2
      const paginationComponent = fixture.debugElement.query(By.directive(PaginationComponent));
      paginationComponent.componentInstance.pageChange.emit(2);
      paginationComponent.componentInstance.paginationChange.emit({ page: 2, pageSize: 10 });
      // Then current page should be set to 2
      expect(component.pageSize).toEqual(10);
      expect(component.currentPage).toEqual(2);
      // And filtered projects should be the 10th last projects (current pageSize)
      expect(component.filteredProjects).toEqual(component.projects.slice(10, 20));
    });

    it('should apply search when refreshing', async () => {
      // Given a component has 20 elements
      component.projects = generateProjects(20);
      component.searchCtrl.patchValue('1');
      expect(component.filteredProjects.length).toEqual(10);

      const paginationComponent = fixture.debugElement.query(By.directive(PaginationComponent));
      expect(component.filteredProjects.length).toEqual(10);
      const matchingSearchOnly = component.filteredProjects.every(p => p.name.includes('1'));
      expect(matchingSearchOnly).toBeTruthy();
      paginationComponent.componentInstance.pageSizeChange.emit(20);
      paginationComponent.componentInstance.paginationChange.emit({ page: 1, pageSize: 20 });
      fixture.detectChanges();
      // Then total number of page should be set to 20
      expect(component.pageSize).toEqual(20);
      // And filtered projects should be the 11 projects matching search
      expect(component.filteredProjects.length).toEqual(11);
      expect(component.filteredProjects.every(p => p.name.includes('1')));
    });
  });

  describe('Test delete', () => {
    it('Should show confirm modal and delete', done => {
      // Given the service.all method has been called once for initialization
      expect(service.all).toHaveBeenCalledTimes(1);
      service.delete.and.returnValue(of(undefined));
      const mockModal = {
        componentInstance: {
          confirmationMessage: '',
          action: undefined
        }
      } as unknown as NgbModalRef;
      spyOn(ngbModal, 'open').and.returnValue(mockModal);

      // When calling delete
      component.showConfirmDeleteModal(project1);

      // Then the modal should have been opened and the confirm action should trigger the delete
      expect(ngbModal.open).toHaveBeenCalledWith(SimpleConfirmModalComponent);
      expect(mockModal.componentInstance.confirmationMessage).toEqual(
        'Are you sure you want to delete this project?'
      );
      expect(typeof mockModal.componentInstance.action).toEqual('function');
      const action = mockModal.componentInstance.action();

      action.subscribe(() => {
        expect(service.delete).toHaveBeenCalledWith('p1');
        // And the service.all method should have been called a second time for the refresh
        expect(service.all).toHaveBeenCalledTimes(2);
        done();
      });
    });
    it('Should handle http error', () => {
      // Given the delete request throws an error
      const project = new Project('id1');
      const error = { message: 'Delete failed' } as HttpErrorResponse;
      service.delete.and.returnValue(throwError(() => error));
      expect(service.all).toHaveBeenCalledTimes(1);
      spyOn(modalService, 'error');

      // When deleting
      component.deleteProject(project).subscribe();

      // Then the modal service error method should have been called once
      expect(modalService.error).toHaveBeenCalledOnceWith(DELETE_PROJECT_ERROR_MSG, error);
      // And the list should have been reloaded
      expect(service.all).toHaveBeenCalledTimes(2);
    });
  });
});
