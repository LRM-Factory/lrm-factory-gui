import { NavMenuItem } from '../nav-menu/nav-menu-item';

export interface INavMenuFactory<T = unknown> {
  buildMenus(source?: T): NavMenuItem[];
}
