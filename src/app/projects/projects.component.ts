import { Component, OnDestroy, OnInit } from '@angular/core';
import { ProjectService } from '../core/service/project.service';
import { catchError, Observable, of, startWith, Subscription, switchMap, tap } from 'rxjs';
import { Project } from '../core/model/project/project';
import { FormControl } from '@angular/forms';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { Router } from '@angular/router';
import { ModalService } from '../shared/modals/modal.service';
import {
  CONFIRM_DELETE_PROJECT_MSG,
  DELETE_PROJECT_ERROR_MSG,
  TOAST_PROJECT_DELETED
} from '../core/message/message.constant';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../shared/toast/toast.service';

@Component({
  selector: 'lrm-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit, OnDestroy {
  /**
   * Full list of all projects
   */
  projects: Project[] = [];
  /**
   * List of projects displayed after search and pagination
   */
  filteredProjects: Project[] = [];
  /**
   * Control form for search
   */
  searchCtrl = new FormControl('', { nonNullable: true });
  /**
   * For pagination - total number of projects, matching current search
   */
  total = 0;
  /**
   * Current page
   */
  currentPage = 1;
  /**
   * Current number of projects per page, defined by the select
   */
  pageSize = 10;

  sub: Subscription;

  faTrash: IconDefinition = faTrash;

  constructor(
    private readonly projectService: ProjectService,
    private readonly modalService: ModalService,
    private readonly toastService: ToastService,
    private readonly router: Router
  ) {
    // Init the form control to update the project list after a search
    this.sub = this.searchCtrl.valueChanges
      .pipe(
        startWith(''),
        tap(() => this.refreshList())
      )
      .subscribe();
  }

  ngOnInit(): void {
    this.initProjects().subscribe();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  initProjects(): Observable<Project[]> {
    return this.getAllProjects().pipe(
      tap((projects: Project[]) => {
        this.projects = projects ?? [];
        this.refreshList();
      })
    );
  }

  getAllProjects(): Observable<Project[]> {
    return this.projectService.all();
  }

  search(text: string): Project[] {
    const cleanText = (text ?? '').trim().toLowerCase();
    return this.projects.filter((p: Project) =>
      [p.name.toLowerCase(), p.status.stage.toLowerCase(), p.status.status?.toLowerCase()].some(
        (value: string | undefined) => value?.includes(cleanText)
      )
    );
  }

  refreshList(): void {
    // Retrieve the results based on current search
    const matchResults = this.search(this.searchCtrl.value);
    // Resolve pagination, for matching results only
    this.filteredProjects = [...matchResults].slice(
      (this.currentPage - 1) * this.pageSize,
      (this.currentPage - 1) * this.pageSize + this.pageSize
    );
    this.total = matchResults.length;
  }

  deleteProject(project: Project): Observable<Project[]> {
    return this.projectService.delete(project.identifier).pipe(
      tap(() => this.toastService.success(TOAST_PROJECT_DELETED)),
      catchError((err: HttpErrorResponse) =>
        of(this.modalService.error(DELETE_PROJECT_ERROR_MSG, err))
      ),
      switchMap(() => this.initProjects())
    );
  }

  showConfirmDeleteModal(project: Project): void {
    this.modalService.confirm(CONFIRM_DELETE_PROJECT_MSG, () => this.deleteProject(project));
  }
  openProject(project: Project): void {
    this.router.navigate([`/projects/view/${project.identifier}/summary`]);
  }
}
