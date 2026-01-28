import { ProjectMenuFactory } from './project-menu.factory';
import { Project } from '../../core/model/project/project';
import { NavMenuItem } from '../../shared/components/nav-menu/nav-menu-item';

describe('ProjectMenuFactory test', () => {
  let factory: ProjectMenuFactory;
  let project: Project;

  beforeEach(() => {
    project = new Project('projectId', 'Test Project');
    factory = new ProjectMenuFactory();
  });
  it('should return the menu items', () => {
    expect(factory.buildMenus(project)).toEqual([
      new NavMenuItem(
        '/projects',
        'Projects',
        [
          new NavMenuItem(`/projects/view/${project.identifier}/summary`, 'Summary', undefined, [
            `/projects/edit/${project.identifier}`
          ]),
          new NavMenuItem('', 'Files', [
            new NavMenuItem(`/projects/view/${project.identifier}/sources`, 'Sources'),
            new NavMenuItem(`/projects/view/${project.identifier}/rules`, 'Rules'),
            new NavMenuItem(`/projects/view/${project.identifier}/incoming`, 'Incoming'),
            new NavMenuItem(`/projects/view/${project.identifier}/outcoming`, 'Outcoming')
          ]),
          new NavMenuItem('', 'Conversion', [
            new NavMenuItem(`/projects/view/${project.identifier}/configuration`, 'Configuration'),
            new NavMenuItem(`/projects/view/${project.identifier}/analysis`, 'Analysis'),
            new NavMenuItem(`/projects/view/${project.identifier}/migration`, 'Migration')
          ])
        ],
        [],
        undefined,
        'navbar-root'
      ),
      new NavMenuItem('/about', 'About', [], [], undefined, 'navbar-root')
    ]);
  });
  it('should include the syrtis menu item', () => {
    project.syrtisImportIdentifier = 'syrtisImportId';

    expect(factory.buildMenus(project)).toEqual([
      new NavMenuItem(
        '/projects',
        'Projects',
        [
          new NavMenuItem(`/projects/view/${project.identifier}/summary`, 'Summary', undefined, [
            `/projects/edit/${project.identifier}`
          ]),
          new NavMenuItem('', 'Files', [
            new NavMenuItem(`/projects/view/${project.identifier}/sources`, 'Sources'),
            new NavMenuItem(`/projects/view/${project.identifier}/rules`, 'Rules'),
            new NavMenuItem(`/projects/view/${project.identifier}/incoming`, 'Incoming'),
            new NavMenuItem(`/projects/view/${project.identifier}/outcoming`, 'Outcoming')
          ]),
          new NavMenuItem('', 'Conversion', [
            new NavMenuItem(`/projects/view/${project.identifier}/configuration`, 'Configuration'),
            new NavMenuItem(`/projects/view/${project.identifier}/analysis`, 'Analysis'),
            new NavMenuItem(`/projects/view/${project.identifier}/migration`, 'Migration'),
            // Should include the Syrtis MENU
            new NavMenuItem(`/projects/view/${project.identifier}/syrtis`, 'Syrtis')
          ])
        ],
        [],
        undefined,
        'navbar-root'
      ),
      new NavMenuItem('/about', 'About', [], [], undefined, 'navbar-root')
    ]);
  });
});
