import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavMenuItem } from './nav-menu-item';
import { Router } from '@angular/router';
import { NavMenu } from './nav-menu';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'lrm-nav-menu',
  standalone: true,
  imports: [CommonModule, FontAwesomeModule],
  templateUrl: './nav-menu.component.html',
  styleUrls: ['./nav-menu.component.scss']
})
export class NavMenuComponent {
  menuState: NavMenu = new NavMenu();
  private _items: NavMenuItem[] = [];

  @Input() set items(items: NavMenuItem[]) {
    this._items = items ?? [];
  }

  get items(): NavMenuItem[] {
    return this._items;
  }

  @Input() set initialState(state: NavMenu | undefined) {
    const nextMenuState: NavMenu = state
      ? {
          ...this.menuState,
          ...state
        }
      : new NavMenu();
    // Display selected item's children if any
    if (
      nextMenuState.selected?.children?.length &&
      !this.menuState.toggled.includes(nextMenuState.selected)
    ) {
      nextMenuState.toggled.push(nextMenuState.selected);
    }
    this.menuState = nextMenuState;
  }

  faChevron = faChevronRight;

  constructor(private readonly router: Router) {}

  selectNode(navMenu: NavMenuItem): void {
    if (navMenu.path) {
      this.router.navigate([navMenu.path]);
    } else {
      this.toggle(navMenu);
    }
  }

  toggle(navMenu: NavMenuItem): void {
    if (navMenu?.children?.length > 0) {
      const index = this.menuState.toggled.indexOf(navMenu);
      // Close if it was toggled
      if (index > -1) {
        this.menuState.toggled.splice(index, 1);
      } else {
        // Toggle if it was closed
        this.menuState.toggled.push(navMenu);
      }
    }
  }

  isToggled(item: NavMenuItem): boolean {
    return this.menuState.toggled.includes(item);
  }

  isSelected(item: NavMenuItem): boolean {
    return this.menuState.selected === item;
  }
}
