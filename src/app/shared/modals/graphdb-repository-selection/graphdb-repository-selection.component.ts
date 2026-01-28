import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { GraphDBService } from '../../../core/service/graphdb.service';
import { GraphDBRepository } from '../../../core/model/graphdb/graphdb-repository';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'lrm-graphdb-repository-selection',
  standalone: true,
  templateUrl: './graphdb-repository-selection.component.html',
  styleUrls: ['./graphdb-repository-selection.component.scss'],
  imports: [FormsModule]
})
export class GraphDBRepositorySelectionComponent implements OnInit {
  repositories: GraphDBRepository[] = [];
  selectedRepositoryId = '';
  clearRepository = false;
  loading = true;
  error = '';

  constructor(
    public activeModal: NgbActiveModal,
    private graphDBService: GraphDBService
  ) {}

  ngOnInit(): void {
    this.loadRepositories();
  }

  loadRepositories(): void {
    this.loading = true;
    this.error = '';

    this.graphDBService.getGraphDBRepositories().subscribe({
      next: repositories => {
        this.repositories = repositories;
        this.loading = false;

        // Select the first writable repository by default if available
        const writableRepo = this.repositories.find(repo => repo.writable);
        if (writableRepo) {
          this.selectedRepositoryId = writableRepo.id;
        }
      },
      error: err => {
        console.error('Failed to load GraphDB repositories', err);
        this.error = 'Failed to load GraphDB repositories. Please try again.';
        this.loading = false;
      }
    });
  }

  confirm(): void {
    this.activeModal.close({
      repositoryId: this.selectedRepositoryId,
      clearRepository: this.clearRepository
    });
  }

  dismiss(): void {
    this.activeModal.dismiss();
  }

  isConfirmDisabled(): boolean {
    return !this.selectedRepositoryId || this.loading;
  }
}
