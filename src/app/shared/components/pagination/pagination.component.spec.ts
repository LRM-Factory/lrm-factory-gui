import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginationComponent } from './pagination.component';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

describe('TablePaginationComponent', () => {
  let component: PaginationComponent;
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgbPaginationModule, PaginationComponent, CommonModule, FormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Runtime', () => {
    describe('Test showPagination method', () => {
      it('should return false if disabled is true', () => {
        // Given disabled is true, and total size > 5
        component.disabled = true;
        component.totalSize = 12;

        // When
        const show = component.showPagination();

        // Then
        expect(show).toBeFalse();
      });
      it('should return false if totalSize is inferior to 5', () => {
        // Given disabled is false and total size is 5;
        component.disabled = false;
        component.pageSize = 5;

        expect(component.showPagination()).toBeFalse();
      });
      it('should return true if totalSize is superior to 5', () => {
        // Given disabled is false and totalSize is 6
        component.disabled = false;
        component.totalSize = 6;

        expect(component.showPagination()).toBeTrue();
      });
    });
    describe('onPageChange method', () => {
      it('should emit pageChange', () => {
        spyOn(component.pageChange, 'emit');
        spyOn(component.paginationChange, 'emit');
        component.totalSize = 12;
        component.page = 1;
        component.pageSize = 10;
        component.disabled = false;

        component.onPageChange(2);

        expect(component.pageChange.emit).toHaveBeenCalledWith(2);
        expect(component.paginationChange.emit).toHaveBeenCalledWith({ page: 2, pageSize: 10 });
      });
    });
    describe('onPageSizeChange method', () => {
      it('should emit pageSizeChange', () => {
        spyOn(component.pageSizeChange, 'emit');
        spyOn(component.paginationChange, 'emit');
        component.totalSize = 12;
        component.page = 1;
        component.pageSize = 10;
        component.disabled = false;

        component.onPageSizeChange(5);

        expect(component.pageSizeChange.emit).toHaveBeenCalledWith(5);
        expect(component.paginationChange.emit).toHaveBeenCalledWith({ page: 1, pageSize: 5 });
      });
    });
  });
});
