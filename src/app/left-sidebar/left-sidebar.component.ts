import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavMenuItem } from '../shared/components/nav-menu/nav-menu-item';
import { ActivatedRoute, Event, NavigationEnd, Router } from '@angular/router';
import { filter, map, tap } from 'rxjs/operators';
import { getDataFromRoute } from '../core/utils/router.utils';
import { Subscription } from 'rxjs';
import { NavMenu } from '../shared/components/nav-menu/nav-menu';
import { findFirstInTree, findParents } from '../core/utils/collection.utils';
import { LeftSidebarMenuFactory } from './left-sidebar-menu.factory';

@Component({
  selector: 'lrm-left-sidebar',
  templateUrl: './left-sidebar.component.html',
  styleUrls: ['./left-sidebar.component.scss']
})
export class LeftSidebarComponent implements OnInit, OnDestroy {
  private routerSub?: Subscription;

  /**
   * Default menu items to use if none were defined in the route configuration
   */
  defaultItems: NavMenuItem[] = new LeftSidebarMenuFactory().buildMenus();

  /**
   * Menu items defined in the route configuration
   */
  customItems?: NavMenuItem[];

  /**
   * Initial state for the nav menu component
   */
  initialState?: NavMenu;

  get items(): NavMenuItem[] {
    return this.customItems ?? this.defaultItems;
  }

  constructor(
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.routerSub = this.router.events
      .pipe(
        filter((event: Event) => event instanceof NavigationEnd),
        // Route data is defined in the 2nd child route outlet, while the sidebar is at the 1st level.
        // So in this case we need to extract from the 2nd child of current activated route, starting from the root
        map(() => getDataFromRoute(this.activatedRoute, 2)),
        tap(({ leftMenu }) => this.updateMenu(leftMenu))
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  private updateMenu(menu: NavMenuItem[]): void {
    this.customItems = menu?.length > 0 ? menu : undefined;
    // Find the menu item to associate with current route
    const selected: NavMenuItem | undefined = findFirstInTree<NavMenuItem>(
      this.items,
      (item: NavMenuItem) => item.activatedByPaths.includes(this.router.url)
    );

    // Set the initial state for the navMenu
    this.initialState = new NavMenu(selected, findParents(this.items, selected) as NavMenuItem[]);
  }
}
