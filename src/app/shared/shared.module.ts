import { NgModule } from '@angular/core';
import { FilesTableComponent } from './components/files-table/files-table.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { SelectFilesTableComponent } from './components/select-files-table/select-files-table.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { PaginationComponent } from './components/pagination/pagination.component';

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    NgbPaginationModule,
    FaIconComponent,
    PaginationComponent
  ],
  exports: [FilesTableComponent, SelectFilesTableComponent],
  declarations: [FilesTableComponent, SelectFilesTableComponent],
  providers: []
})
export class SharedModule {}
