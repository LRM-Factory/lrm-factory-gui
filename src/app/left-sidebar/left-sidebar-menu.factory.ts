import { INavMenuFactory } from '../shared/components/interface/nav-menu-factory.interface';
import { NavMenuItem } from '../shared/components/nav-menu/nav-menu-item';

/**
 * Factory to define the default items displayed in the left menu
 *
 * Used for all the routes that didn't define a MenuResolver in their route configuration
 *
 */
export class LeftSidebarMenuFactory implements INavMenuFactory {
  buildMenus(): NavMenuItem[] {
    return [
      new NavMenuItem('/projects', 'Projects', [], [], undefined, 'navbar-root'),
      new NavMenuItem('/about', 'About', [], [], undefined, 'navbar-root')
    ];
  }
}
