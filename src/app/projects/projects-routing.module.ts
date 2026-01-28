import { RouterModule, Routes } from '@angular/router';
import { ProjectsComponent } from './projects.component';
import { NgModule } from '@angular/core';
import { CreateProjectComponent } from './create-project/create-project.component';
import { ProjectComponent } from './project/project.component';
import { ProjectResolver } from './resolvers/project.resolver';
import { SourceComponent } from './files/source/source.component';
import { ConfigurationComponent } from './conversion/configuration/configuration.component';
import { ProjectMenuResolver } from './resolvers/project-menu.resolver';
import { ConversionSettingsResolver } from './resolvers/conversion-settings.resolver';
import { RulesComponent } from './files/rules/rules.component';
import { IncomingComponent } from './files/incoming/incoming.component';
import { OutcomingComponent } from './files/outcoming/outcoming.component';
import { StorageObjectType } from '../core/model/storage/storage-object-type';
import { StorageObjectsResolver } from './resolvers/storage-objects.resolver';
import { JobsResolver } from './resolvers/jobs.resolver';
import { AnalysisComponent } from './conversion/analysis/analysis.component';
import { MigrationComponent } from './conversion/migration/migration.component';
import { MigrationStatisticsResolver } from './resolvers/migration-statistics.resolver';
import { SyrtisImportResolver } from './resolvers/syrtis-import.resolver';
import { SyrtisReportComponent } from './conversion/syrtis-report/syrtis-report.component';

export const ProjectsRoutes: Routes = [
  {
    path: '',
    component: ProjectsComponent
  },
  {
    path: 'new',
    component: CreateProjectComponent,
    data: {
      breadcrumb: 'New Project'
    }
  },
  {
    path: 'view/:projectId/summary',
    component: ProjectComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver,
      jobs: JobsResolver
    }
  },
  {
    path: 'view/:projectId/sources',
    component: SourceComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      },
      storageObjectType: StorageObjectType.SOURCES,
      title: 'Source'
    },
    resolve: {
      storageObjects: StorageObjectsResolver,
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  },
  {
    path: 'view/:projectId/incoming',
    component: IncomingComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      },
      storageObjectType: StorageObjectType.CONFIGURATION_INCOMING,
      title: 'Incoming'
    },
    resolve: {
      storageObjects: StorageObjectsResolver,
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  },
  {
    path: 'view/:projectId/outcoming',
    component: OutcomingComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      },
      storageObjectType: StorageObjectType.CONFIGURATION_OUTCOMING,
      title: 'Outcoming'
    },
    resolve: {
      storageObjects: StorageObjectsResolver,
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  },
  {
    path: 'view/:projectId/rules',
    component: RulesComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      },
      storageObjectType: StorageObjectType.CONFIGURATION_RULES,
      title: 'Rules'
    },
    resolve: {
      storageObjects: StorageObjectsResolver,
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  },
  {
    path: 'view/:projectId/configuration',
    component: ConfigurationComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver,
      conversionSettings: ConversionSettingsResolver
    }
  },
  {
    path: 'view/:projectId/analysis',
    component: AnalysisComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver,
      conversionSettings: ConversionSettingsResolver
    }
  },
  {
    path: 'view/:projectId/migration',
    component: MigrationComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver,
      conversionSettings: ConversionSettingsResolver,
      migrationStats: MigrationStatisticsResolver,
      syrtisImport: SyrtisImportResolver
    }
  },
  {
    path: 'view/:projectId/syrtis',
    component: SyrtisReportComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  },
  {
    path: 'edit/:projectId',
    component: CreateProjectComponent,
    data: {
      breadcrumb: {
        alias: 'projectName'
      }
    },
    resolve: {
      project: ProjectResolver,
      leftMenu: ProjectMenuResolver
    }
  }
];

@NgModule({
  imports: [RouterModule.forChild(ProjectsRoutes)]
})
export class ProjectsRoutingModule {}
