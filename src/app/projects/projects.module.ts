import { NgModule } from '@angular/core';
import { ProjectsComponent } from './projects.component';
import { ProjectsRoutingModule } from './projects-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  NgbDropdownModule,
  NgbModalModule,
  NgbNavModule,
  NgbPaginationModule,
  NgbToastModule,
  NgbTypeaheadModule
} from '@ng-bootstrap/ng-bootstrap';
import { NavbarComponent } from '../navbar/navbar.component';
import { RouterLink } from '@angular/router';
import { CreateProjectComponent } from './create-project/create-project.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SimpleConfirmModalComponent } from '../shared/modals/simple-confirm-modal/simple-confirm-modal.component';
import { ProjectComponent } from './project/project.component';
import { SourceComponent } from './files/source/source.component';
import { SharedModule } from '../shared/shared.module';
import { ConfigurationComponent } from './conversion/configuration/configuration.component';
import { StepperComponent } from '../shared/components/stepper/stepper.component';
import { RulesComponent } from './files/rules/rules.component';
import { ConfigurationSettingsFilesComponent } from './files/configuration-settings-files/configuration-settings-files.component';
import { IncomingComponent } from './files/incoming/incoming.component';
import { OutcomingComponent } from './files/outcoming/outcoming.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { AnalysisComponent } from './conversion/analysis/analysis.component';
import { MigrationComponent } from './conversion/migration/migration.component';
import { AnalysisResultsComponent } from './conversion/analysis/analysis-results/analysis-results.component';
import { MigrationReportComponent } from './conversion/migration/migration-report/migration-report.component';
import { StatusCheckerService } from '../shared/components/status-checker/status-checker.service';
import { StatusCheckerComponent } from '../shared/components/status-checker/status-checker.component';
import { StepFactory } from '../shared/components/stepper/step-factory.interface';
import { ProjectStepFactory } from './project/project-step.factory';
import { ProjectStatusService } from '../core/service/project-status.service';
import { SyrtisReportComponent } from './conversion/syrtis-report/syrtis-report.component';
import { ConfigurationFilesComponent } from './conversion/configuration/configuration-files/configuration-files.component';
import { AnalysisUnresolvedResultComponent } from './conversion/analysis/analysis-unresolved-result/analysis-unresolved-result.component';
import { ProjectReportService } from '../core/service/project-report.service';

@NgModule({
  imports: [
    ProjectsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    NavbarComponent,
    RouterLink,
    FontAwesomeModule,
    SimpleConfirmModalComponent,
    NgbModalModule,
    SharedModule,
    StepperComponent,
    PaginationComponent,
    NgbToastModule,
    AnalysisResultsComponent,
    MigrationReportComponent,
    NgbDropdownModule,
    StatusCheckerComponent,
    NgbNavModule
  ],
  declarations: [
    AnalysisComponent,
    ConfigurationComponent,
    ConfigurationSettingsFilesComponent,
    CreateProjectComponent,
    IncomingComponent,
    MigrationComponent,
    OutcomingComponent,
    ProjectComponent,
    ProjectsComponent,
    RulesComponent,
    SyrtisReportComponent,
    SourceComponent,
    ConfigurationFilesComponent,
    AnalysisUnresolvedResultComponent
  ],
  providers: [
    {
      provide: StatusCheckerService,
      useExisting: ProjectStatusService
    },
    {
      provide: StepFactory,
      useClass: ProjectStepFactory
    },
    ProjectReportService
  ]
})
export class ProjectsModule {}
