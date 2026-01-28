import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { Pagination } from './pagination';

@Component({
  selector: 'lrm-pagination',
  standalone: true,
  imports: [NgIf, NgFor, NgbPagination, FormsModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  options: number[] = [5, 10, 20];

  @Input() totalSize? = 0;
  @Input() page = 0;
  @Input() pageSize = 10;
  @Input() disabled = false;

  @Output() pageChange: EventEmitter<number> = new EventEmitter<number>();
  @Output() pageSizeChange: EventEmitter<number> = new EventEmitter<number>();
  @Output() paginationChange: EventEmitter<Pagination> = new EventEmitter<Pagination>();

  showPagination(): boolean {
    return (
      !this.disabled &&
      !!this.options?.length &&
      !!this.totalSize &&
      this.totalSize >= this.options[0]
    );
  }

  onPageChange(page: number): void {
    this.pageChange.emit(page);
    this.paginationChange.emit({ page, pageSize: this.pageSize });
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSizeChange.emit(pageSize);
    this.paginationChange.emit({ page: this.page, pageSize });
  }
}
