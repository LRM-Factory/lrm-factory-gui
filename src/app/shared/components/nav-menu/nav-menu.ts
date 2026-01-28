import { NavMenuItem } from './nav-menu-item';

export class NavMenu {
  constructor(
    public selected?: NavMenuItem | undefined,
    public toggled: NavMenuItem[] = []
  ) {}
}
