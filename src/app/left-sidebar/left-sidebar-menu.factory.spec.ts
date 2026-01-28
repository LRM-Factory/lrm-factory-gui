import { LeftSidebarMenuFactory } from './left-sidebar-menu.factory';
import { NavMenuItem } from '../shared/components/nav-menu/nav-menu-item';

describe('LeftSidebarMenuFactory test', () => {
  it('Should return the menu items', () => {
    expect(new LeftSidebarMenuFactory().buildMenus()).toEqual([
      new NavMenuItem('/projects', 'Projects', [], [], undefined, 'navbar-root'),
      new NavMenuItem('/about', 'About', [], [], undefined, 'navbar-root')
    ]);
  });
});
