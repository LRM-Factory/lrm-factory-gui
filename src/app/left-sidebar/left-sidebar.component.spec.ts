import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeftSidebarComponent } from './left-sidebar.component';
import { NavMenuComponent } from '../shared/components/nav-menu/nav-menu.component';
import { RouterTestingModule } from '@angular/router/testing';
import { NavMenuItem } from '../shared/components/nav-menu/nav-menu-item';
import { ActivatedRoute, Router } from '@angular/router';

describe('LeftSidebarComponent', () => {
  let component: LeftSidebarComponent;
  let fixture: ComponentFixture<LeftSidebarComponent>;

  let activatedRoute: ActivatedRoute;
  let root: NavMenuItem;

  let router: Router;

  beforeEach(() => {
    root = new NavMenuItem('/', 'Root test');
    root.children = [
      new NavMenuItem('/path1', 'MenuItem1'),
      new NavMenuItem('/path2', 'MenuItem2', [], ['/someOtherPath']),
      new NavMenuItem('/path3', 'MenuItem3', [new NavMenuItem('/path4', 'ChildMenu1')])
    ];
    activatedRoute = {
      firstChild: {
        firstChild: {
          snapshot: {
            data: {
              leftMenu: [root]
            }
          }
        }
      }
    } as unknown as ActivatedRoute;
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NavMenuComponent,
        RouterTestingModule.withRoutes([
          { path: 'path1', component: LeftSidebarComponent },
          { path: 'path2', component: LeftSidebarComponent },
          { path: 'path3', component: LeftSidebarComponent },
          { path: 'path4', component: LeftSidebarComponent },
          { path: 'someOtherPath', component: LeftSidebarComponent }
        ])
      ],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: activatedRoute
        }
      ],
      declarations: [LeftSidebarComponent]
    });
    fixture = TestBed.createComponent(LeftSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    router = TestBed.inject(Router);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Runtime', () => {
    it('Should return the default state if the custom is not defined', () => {
      expect(component.customItems).toBeUndefined();
      expect(component.items).toEqual(component.defaultItems);
    });

    it('Should return the custom state if defined', () => {
      component.customItems = [new NavMenuItem('/test1', 'Test Menu item1')];
      expect(component.items).toEqual(component.customItems);
    });

    it('Should set the toggled on route change', async () => {
      // Given customItems are not yet defined
      expect(component.customItems).toBeUndefined();

      // when router is called for another route
      await router.navigate(['path2']);

      // Then customItems should have been set to [root]
      expect(component.customItems).toEqual([root]);
    });
    it('Should toggle the parent menu items', async () => {
      // Given customItems are not yet defined
      expect(component.customItems).toBeUndefined();

      // when router is called for another route
      await router.navigate(['/path4']);

      // Then customItems should have been set to menuItems and selected and toggled should have been set
      expect(component.customItems).toEqual([root]);
      expect(component.initialState?.selected).toEqual(root.children[2].children[0]);
      expect(component.initialState?.toggled).toEqual([root, root.children[2]]);
    });
    it('Should select and toggle from the alsoSelectedBy attribute', async () => {
      // Given customItems are not yet defined
      expect(component.customItems).toBeUndefined();

      // when router is called for a route that matches the alsoSelectedRoute attribute of one of the menu items
      await router.navigate(['/someOtherPath']);

      // Then customItems should have selected the menuItem from the alsoSelectedBy attribute
      expect(component.customItems).toEqual([root]);
      expect(component.initialState?.selected).toEqual(root.children[1]);
      expect(component.initialState?.toggled).toEqual([root]);
    });
  });

  describe('Destroy', () => {
    it('Should unsubscribe from router events', () => {
      expect(component['routerSub']?.closed).toBeFalse();

      component.ngOnDestroy();

      expect(component['routerSub']?.closed).toBeTrue();
    });
  });
});
