import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GraphDBRepository } from '../../../core/model/graphdb/graphdb-repository';
import { GraphDBService } from '../../../core/service/graphdb.service';
import { FormsModule } from '@angular/forms';
import { GraphDBRepositorySelectionComponent } from './graphdb-repository-selection.component';
import { of, throwError } from 'rxjs';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { mockService } from '../../../../testing/utils/test.utils';

describe('Test GraphDBRepositorySelection', () => {
  let component: GraphDBRepositorySelectionComponent;
  let fixture: ComponentFixture<GraphDBRepositorySelectionComponent>;
  let graphDBService: jasmine.SpyObj<GraphDBService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        NgbActiveModal,
        mockService(GraphDBService, 'GraphDBService', ['getGraphDBRepositories'])
      ]
    });
    graphDBService = TestBed.inject(GraphDBService) as jasmine.SpyObj<GraphDBService>;

    // Configure the spy to return an empty array by default
    graphDBService.getGraphDBRepositories.and.returnValue(of([]));

    fixture = TestBed.createComponent(GraphDBRepositorySelectionComponent);
    component = fixture.componentInstance;
  });
  describe('Load Repositories', () => {
    it('should set loading to false when loadRepositories is called', () => {
      // Given
      component.loading = false;
      graphDBService.getGraphDBRepositories.and.returnValue(of([]));

      // When
      component.loadRepositories();

      // Then
      expect(component.loading).toBeFalsy();
      expect(component.error).toBe('');
    });

    it('should set repositories with data from service and select first writable repository', () => {
      // Given
      const mockRepositories: GraphDBRepository[] = [
        {
          id: 'repo1',
          writable: false,
          title: 'Repository 1',
          description: null,
          location: '',
          readable: false
        },
        {
          id: 'repo2',
          writable: true,
          title: 'Repository 2',
          description: null,
          location: '',
          readable: false
        },
        {
          id: 'repo3',
          writable: false,
          title: 'Repository 3',
          description: null,
          location: '',
          readable: false
        }
      ];
      graphDBService.getGraphDBRepositories.and.returnValue(of(mockRepositories));

      // When
      component.loadRepositories();

      // Then
      expect(component.loading).toBeFalsy();
      expect(component.error).toBe('');
      expect(component.repositories).toEqual(mockRepositories);
      expect(component.selectedRepositoryId).toBe('repo2');
      expect(graphDBService.getGraphDBRepositories).toHaveBeenCalledTimes(1);
    });

    it('should handle error and set appropriate error message', () => {
      // Given
      component.loading = false;
      component.error = '';
      graphDBService.getGraphDBRepositories.and.returnValue(
        throwError(() => new Error('Network error'))
      );

      // When
      component.loadRepositories();

      // Then
      expect(component.loading).toBeFalse();
      expect(component.error).toBe('Failed to load GraphDB repositories. Please try again.');
      expect(graphDBService.getGraphDBRepositories).toHaveBeenCalledTimes(1);
    });

    it('should select the first writable repository when multiple writable repositories exist', () => {
      // Given
      const mockRepositories: GraphDBRepository[] = [
        {
          id: 'repo1',
          writable: false,
          title: 'Repository 1',
          description: null,
          location: '',
          readable: true
        },
        {
          id: 'repo2',
          writable: true,
          title: 'Repository 2',
          description: null,
          location: '',
          readable: true
        },
        {
          id: 'repo3',
          writable: true,
          title: 'Repository 3',
          description: null,
          location: '',
          readable: true
        }
      ];
      graphDBService.getGraphDBRepositories.and.returnValue(of(mockRepositories));

      // When
      component.loadRepositories();

      // Then
      expect(component.loading).toBeFalsy();
      expect(component.error).toBe('');
      expect(component.repositories).toEqual(mockRepositories);
      expect(component.selectedRepositoryId).toBe('repo2');
      expect(graphDBService.getGraphDBRepositories).toHaveBeenCalledTimes(1);
    });
  });

  describe('Test confirm', () => {
    it('should call activeModal.close with the correct parameters when confirm is called', () => {
      // Given
      const activeModal = TestBed.inject(NgbActiveModal);
      spyOn(activeModal, 'close');
      component.selectedRepositoryId = 'test-repo-id';
      component.clearRepository = true;

      // When
      component.confirm();

      // Then
      expect(activeModal.close).toHaveBeenCalledOnceWith({
        repositoryId: 'test-repo-id',
        clearRepository: true
      });
    });

    it('should pass the currently selected repository ID when confirm is called', () => {
      // Given
      const activeModal = TestBed.inject(NgbActiveModal);
      spyOn(activeModal, 'close');
      const specificRepoId = 'specific-test-repo';
      component.selectedRepositoryId = specificRepoId;
      component.clearRepository = false;

      // When
      component.confirm();

      // Then
      expect(activeModal.close).toHaveBeenCalledOnceWith({
        repositoryId: specificRepoId,
        clearRepository: false
      });
    });

    it('should maintain the state of clearRepository flag when confirm is called', () => {
      // Given
      const activeModal = TestBed.inject(NgbActiveModal);
      const closeSpy = spyOn(activeModal, 'close');
      component.selectedRepositoryId = 'repo-id';

      // Test with clearRepository = true
      component.clearRepository = true;
      component.confirm();
      expect(activeModal.close).toHaveBeenCalledWith({
        repositoryId: 'repo-id',
        clearRepository: true
      });

      // Reset spy and test with clearRepository = false
      closeSpy.calls.reset();
      component.clearRepository = false;
      component.confirm();
      expect(activeModal.close).toHaveBeenCalledWith({
        repositoryId: 'repo-id',
        clearRepository: false
      });
    });
  });

  describe('Test dismiss', () => {
    it('should call activeModal.dismiss when dismiss method is called', () => {
      // Given
      const activeModal = TestBed.inject(NgbActiveModal);
      spyOn(activeModal, 'dismiss');

      // When
      component.dismiss();

      // Then
      expect(activeModal.dismiss).toHaveBeenCalledTimes(1);
    });
  });

  describe('Test isConfirmDisabled', () => {
    it('should return true when selectedRepositoryId is empty string', () => {
      // Given
      component.selectedRepositoryId = '';
      component.loading = false;

      // When
      const result = component.isConfirmDisabled();

      // Then
      expect(result).toBeTrue();
    });

    it('should return true when loading is true regardless of selectedRepositoryId value', () => {
      // Given
      component.loading = true;
      component.selectedRepositoryId = 'some-repository-id';

      // When
      const result = component.isConfirmDisabled();

      // Then
      expect(result).toBeTrue();

      // And when we set a different repository ID, it should still return true
      component.selectedRepositoryId = 'another-id';
      expect(component.isConfirmDisabled()).toBeTrue();

      // And when we set an empty repository ID, it should still return true
      component.selectedRepositoryId = '';
      expect(component.isConfirmDisabled()).toBeTrue();
    });

    it('should return false when selectedRepositoryId is set and loading is false', () => {
      // Given
      component.selectedRepositoryId = 'valid-repository-id';
      component.loading = false;

      // When
      const result = component.isConfirmDisabled();

      // Then
      expect(result).toBeFalse();
    });
  });
});
