import { Component, Input } from '@angular/core';
import { ProjectService } from '../../core/service/project.service';
import { Project } from '../../core/model/project/project';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { catchError, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalService } from '../../shared/modals/modal.service';
import {
  CREATE_PROJECT_ERROR_MSG,
  SAVE_PROJECT_ERROR_MSG,
  TOAST_PROJECT_CREATED,
  TOAST_PROJECT_SAVED
} from '../../core/message/message.constant';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'lrm-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss']
})
export class CreateProjectComponent {
  _project: Project = new Project();

  get project(): Project {
    return this._project;
  }

  /**
   * The project being created / edited
   * This input it's provided by the ProjectResolver, through the route configuration
   */
  @Input() set project(project: Project | undefined | null) {
    this._project = project ?? new Project();
  }

  /**
   * True if component was loaded for editing a project
   */
  get isEdition(): boolean {
    return !!this.project?.identifier;
  }

  constructor(
    private readonly projectService: ProjectService,
    private readonly router: Router,
    private readonly location: Location,
    private readonly modalService: ModalService,
    private readonly toastService: ToastService
  ) {}

  getTitle(): string {
    return `${this.isEdition ? 'Update the' : 'Create a new'} project`;
  }

  submit(): void {
    if (this.isEdition) {
      this.save();
    } else {
      this.createProject();
    }
  }

  /**
   * Triggers the creation of the project, then navigate to the project list page
   */
  createProject(): void {
    this.projectService
      .create(this.project)
      .pipe(
        tap(() => {
          this.toastService.success(TOAST_PROJECT_CREATED);
          this.router.navigate(['/projects']);
        }),
        catchError((err: HttpErrorResponse) =>
          of(this.modalService.error(CREATE_PROJECT_ERROR_MSG, err))
        )
      )
      .subscribe();
  }

  /**
   * Saves the current project and navigates to the project view page
   */
  save(): void {
    if (this.project) {
      this.projectService
        .save(this.project)
        .pipe(
          tap(() => {
            this.toastService.success(TOAST_PROJECT_SAVED);
            this.router.navigate([`/projects/view/${this.project.identifier}/summary`]);
          }),
          catchError((err: HttpErrorResponse) =>
            of(this.modalService.error(SAVE_PROJECT_ERROR_MSG, err))
          )
        )
        .subscribe();
    }
  }

  /**
   * Cancel action : navigate back to previous page
   */
  returnTo(): void {
    this.location.back();
  }
}
