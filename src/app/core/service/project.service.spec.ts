import { ProjectService } from './project.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Project } from '../model/project/project';
import { generateProjects } from '../../../testing/utils/projects-test.utils';

describe('Test service: Project Service', () => {
  let projectService: ProjectService;
  let httpMock: HttpTestingController;

  let projects: Project[];

  beforeEach(() => {
    projects = generateProjects(5);
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectService]
    });
    projectService = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Test get one project', () => {
    it('Should get the project from identifier', () => {
      // Given the project
      const project: Project = new Project('ProjectId', 'Project1');
      let response: Project = new Project();

      // When calling create
      projectService.get('ProjectId').subscribe((result: Project | null) => {
        response = result as Project;
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/projects/${project.identifier}`);
      expect(req.request.method).toBe('GET');

      req.flush(project);

      expect(response).toBe(project);
      httpMock.verify();
    });
  });

  describe('Test all method', () => {
    it('Should return all projects', () => {
      let response: Project[] = [];

      projectService.all().subscribe((result: Project[]) => {
        response = result;
      });

      const req = httpMock.expectOne('/api/rest/v1/projects');
      expect(req.request.method).toBe('GET');

      req.flush(projects);

      expect(response).toBe(projects);
      httpMock.verify();
    });
  });
  describe('Test create method', () => {
    it('Should call the create endpoint with the project as body', () => {
      // Given the project
      const project = new Project(undefined, 'newProject1');
      const savedProject = new Project('savedProjectId', 'newProject1');
      let response: Project = new Project();

      // When calling create
      projectService.create(project).subscribe((result: Project) => (response = result));

      // Then
      const req: TestRequest = httpMock.expectOne('/api/rest/v1/projects');
      expect(req.request.method).toBe('POST');

      req.flush(savedProject);

      expect(response).toBe(savedProject);
      httpMock.verify();
    });
  });

  describe('Test delete', () => {
    it('Should delete project', () => {
      // Given the project Id
      const projectId = 'ProjectIdToDelete';

      // When calling delete
      projectService.delete(projectId).subscribe();

      // THen
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/projects/${projectId}`);
      expect(req.request.method).toBe('DELETE');

      req.flush(null);
      httpMock.verify();
    });
  });
});
