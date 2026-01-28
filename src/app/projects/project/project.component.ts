import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Project } from '../../core/model/project/project';
import { ProjectService } from '../../core/service/project.service';
import { catchError, Observable, of } from 'rxjs';
import { Job } from '../../core/model/job/job';
import { ModalService } from '../../shared/modals/modal.service';
import {
  CONFIRM_DELETE_PROJECT_MSG,
  DELETE_PROJECT_ERROR_MSG,
  TOAST_PROJECT_DELETED
} from '../../core/message/message.constant';
import { HttpErrorResponse } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { ToastService } from '../../shared/toast/toast.service';
import { faCopy } from '@fortawesome/free-solid-svg-icons';
import { TOAST_COPY_PROJECT_IDENTIFIER_MSG } from '../../core/message/message.constant';
import { ProjectReportService } from '../../core/service/project-report.service';

@Component({
  selector: 'lrm-project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss']
})
export class ProjectComponent {
  private static readonly FILE_NAME = 'projectReport';

  private _project: Project = new Project();

  protected readonly faCopy = faCopy;

  get project(): Project {
    return this._project;
  }

  /**
   * The project to display
   * This input it's provided by the ProjectResolver, through the route configuration
   */
  @Input() set project(project: Project | undefined | null) {
    this._project = project ?? new Project();
  }

  @Input() jobs: Job[] = [];

  constructor(
    private readonly projectService: ProjectService,
    private readonly modalService: ModalService,
    private readonly toastService: ToastService,
    private readonly router: Router,
    private readonly reportService: ProjectReportService
  ) {}

  /**
   * Go to the edition page
   */
  editProject(): void {
    if (this.project?.identifier) {
      this.router.navigate([`/projects/edit/${this.project.identifier}`]);
    }
  }

  /**
   * Open the confirmation modal and delete the project
   */
  confirmAndDeleteProject(): void {
    if (this.project.identifier) {
      this.modalService.confirm(CONFIRM_DELETE_PROJECT_MSG, () => this.deleteProject());
    }
  }

  /**
   * Delete the project after confirmation
   */
  deleteProject(): Observable<unknown> {
    return this.project?.identifier
      ? this.projectService.delete(this.project.identifier).pipe(
          tap(() => {
            this.toastService.success(TOAST_PROJECT_DELETED);
            this.router.navigate(['/projects']);
          }),
          catchError((err: HttpErrorResponse) =>
            of(this.modalService.error(DELETE_PROJECT_ERROR_MSG, err))
          )
        )
      : of(undefined);
  }

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.project.identifier).then(
      () => this.toastService.success(TOAST_COPY_PROJECT_IDENTIFIER_MSG),
      error => console.error(error)
    );
  }

  generateReport(): void {
    this.reportService
      .generateReport(this.project.identifier, ProjectComponent.FILE_NAME)
      .subscribe();
  }
}
