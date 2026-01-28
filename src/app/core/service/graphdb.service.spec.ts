import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { GraphDBService } from './graphdb.service';
import { GraphDBRepository } from '../model/graphdb/graphdb-repository';

describe('GraphDBService Test', () => {
  let graphDBService: GraphDBService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [GraphDBService]
    });
    graphDBService = TestBed.inject(GraphDBService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Test getGraphDBRepositories', () => {
    it('Should return an array of GraphDBRepository objects when the HTTP request is successful', () => {
      // Given
      const mockRepositories: GraphDBRepository[] = [
        { id: 'repo1', title: 'Repository 1' },
        { id: 'repo2', title: 'Repository 2' }
      ] as GraphDBRepository[];
      let response: GraphDBRepository[] = [];

      // When
      graphDBService.getGraphDBRepositories().subscribe((result: GraphDBRepository[]) => {
        response = result;
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/graphdb/repositories`);
      expect(req.request.method).toBe('GET');

      req.flush(mockRepositories);

      expect(response).toEqual(mockRepositories);
      httpMock.verify();
    });

    it('Should return an empty array when the server returns an empty response', () => {
      // Given
      const emptyResponse: GraphDBRepository[] = [];
      let response: GraphDBRepository[] = [];

      // When
      graphDBService.getGraphDBRepositories().subscribe((result: GraphDBRepository[]) => {
        response = result;
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/graphdb/repositories`);
      expect(req.request.method).toBe('GET');

      req.flush(emptyResponse);

      expect(response).toEqual([]);
      httpMock.verify();
    });
  });

  describe('Test runGraphDBImport', () => {
    it('Should successfully import GraphDB migration results with valid parameters', () => {
      // Given
      const projectId = 'test-project-id';
      const repositoryId = 'test-repo-id';
      const clearRepository = true;
      const successResponse = 'Import successful';
      let response = '';

      // When
      graphDBService
        .runGraphDBImport(projectId, repositoryId, clearRepository)
        .subscribe((result: string) => {
          response = result;
        });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/graphdb/import-migration-results`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        projectId: projectId,
        repositoryId: repositoryId,
        clearRepository: clearRepository
      });

      req.flush(successResponse);

      expect(response).toBe(successResponse);
      httpMock.verify();
    });

    it('Should throw an error when GraphDB import fails', () => {
      // Given
      const projectId = 'test-project-id';
      const repositoryId = 'test-repo-id';
      const clearRepository = false;
      const errorResponse = new ErrorEvent('Network error');
      let errorCaught = false;

      // When
      graphDBService.runGraphDBImport(projectId, repositoryId, clearRepository).subscribe({
        next: () => fail('Should have failed with an error'),
        error: error => {
          errorCaught = true;
          expect(error).toBeTruthy();
        }
      });

      // Then
      const req: TestRequest = httpMock.expectOne(`/api/rest/v1/graphdb/import-migration-results`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        projectId: projectId,
        repositoryId: repositoryId,
        clearRepository: clearRepository
      });

      req.error(errorResponse);

      expect(errorCaught).toBe(true);
      httpMock.verify();
    });
  });
});
