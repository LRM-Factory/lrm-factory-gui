import { NavMenuItem } from '../../shared/components/nav-menu/nav-menu-item';
import { INavMenuFactory } from '../../shared/components/interface/nav-menu-factory.interface';
import { Project } from '../../core/model/project/project';

export class ProjectMenuFactory implements INavMenuFactory<Project> {
  private static buildFilesItems(project: Project): NavMenuItem[] {
    return [
      new NavMenuItem(`/projects/view/${project.identifier}/sources`, 'Sources'),
      new NavMenuItem(`/projects/view/${project.identifier}/rules`, 'Rules'),
      new NavMenuItem(`/projects/view/${project.identifier}/incoming`, 'Incoming'),
      new NavMenuItem(`/projects/view/${project.identifier}/outcoming`, 'Outcoming')
    ];
  }
  private static buildConversionItems(project: Project): NavMenuItem[] {
    const mainItems: NavMenuItem[] = [
      new NavMenuItem(`/projects/view/${project.identifier}/configuration`, 'Configuration'),
      new NavMenuItem(`/projects/view/${project.identifier}/analysis`, 'Analysis'),
      new NavMenuItem(`/projects/view/${project.identifier}/migration`, 'Migration')
    ];
    if (project.syrtisImportIdentifier) {
      mainItems.push(new NavMenuItem(`/projects/view/${project.identifier}/syrtis`, 'Syrtis'));
    }
    return mainItems;
  }
  buildMenus(project?: Project): NavMenuItem[] {
    if (!project) {
      return [];
    }
    return [
      new NavMenuItem(
        '/projects',
        'Projects',
        [
          new NavMenuItem(`/projects/view/${project.identifier}/summary`, 'Summary', undefined, [
            `/projects/edit/${project.identifier}`
          ]),
          new NavMenuItem('', 'Files', ProjectMenuFactory.buildFilesItems(project)),
          new NavMenuItem('', 'Conversion', ProjectMenuFactory.buildConversionItems(project))
        ],
        [],
        undefined,
        'navbar-root'
      ),
      new NavMenuItem('/about', 'About', [], [], undefined, 'navbar-root')
    ];
  }
}
