import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavMenuComponent } from './nav-menu.component';
import { NavMenuItem } from './nav-menu-item';
import { NavMenu } from './nav-menu';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';

describe('NavMenuComponent', () => {
  let component: NavMenuComponent;
  let fixture: ComponentFixture<NavMenuComponent>;

  let router: Router;

  // Data
  let item0: NavMenuItem;
  let item1: NavMenuItem;
  let item11: NavMenuItem;
  let item12: NavMenuItem;
  let item2: NavMenuItem;
  let item3: NavMenuItem;
  let item31: NavMenuItem;
  let item32: NavMenuItem;
  let items: NavMenuItem[];

  const checkNavMenuItems = (nbOfTreeNodes: number, labels: string[]): void => {
    expect(fixture.debugElement.queryAll(By.css('.menu-node')).length).toEqual(nbOfTreeNodes);
    expect(
      fixture.debugElement.queryAll(By.css('.menu-node-name')).map(n => n.nativeElement.innerText)
    ).toEqual(labels);
  };

  const checkNavMenuSelected = (selectedLabel?: string) => {
    const selectedElement = fixture.debugElement.query(
      By.css('.menu-node-selected .menu-node-name')
    );
    const expected =
      (selectedLabel &&
        selectedElement &&
        selectedElement.nativeElement.innerText === selectedLabel) ||
      (!selectedLabel && !selectedElement);
    expect(expected).toBeTrue();
  };

  beforeEach(() => {
    item31 = new NavMenuItem('/path/to/31', 'Item31');
    item32 = new NavMenuItem('/path/to/32', 'Item32');
    item3 = new NavMenuItem('', 'Item3', [item31, item32]);
    item2 = new NavMenuItem('/path/to/2', 'Item2');
    item11 = new NavMenuItem('/path/to/11', 'Item11');
    item12 = new NavMenuItem('/path/to/12', 'Item12');
    item1 = new NavMenuItem('', 'Item1', [item11, item12]);
    item0 = new NavMenuItem('/item0', 'Root', [item1, item2, item3]);
    items = [item0];
  });
  const createComponent = (initialState?: NavMenu): void => {
    TestBed.configureTestingModule({
      imports: [NavMenuComponent, RouterTestingModule]
    });
    router = TestBed.inject<Router>(Router);
    fixture = TestBed.createComponent(NavMenuComponent);
    component = fixture.componentInstance;
    component.items = items;
    component.initialState = initialState;
    fixture.detectChanges();
  };

  describe('Initialization', () => {
    it('should create', () => {
      createComponent();
      expect(component).toBeTruthy();
      expect(component['menuState'].toggled.length).toEqual(0);
      checkNavMenuItems(4, ['Root', 'Item1', 'Item2', 'Item3']);
    });
  });

  describe('Test runtime', () => {
    describe('Test toggle', () => {
      it('Should toggle the menu item', () => {
        createComponent();
        expect(component['menuState'].toggled.length).toEqual(0);

        component.toggle(item3);
        fixture.detectChanges();

        expect(component['menuState'].toggled).toEqual([item3]);
        checkNavMenuItems(6, ['Root', 'Item1', 'Item2', 'Item3', 'Item31', 'Item32']);
      });
      it('Should toggle', () => {
        createComponent({ toggled: [item3] });
        expect(component['menuState'].toggled).toEqual([item3]);
        fixture.detectChanges();
        checkNavMenuItems(6, ['Root', 'Item1', 'Item2', 'Item3', 'Item31', 'Item32']);

        component.toggle(item3);
        fixture.detectChanges();

        expect(component['menuState'].toggled).toEqual([]);
        checkNavMenuItems(4, ['Root', 'Item1', 'Item2', 'Item3']);
      });
      it('Should not toggle if item has no children', () => {
        createComponent();
        expect(component['menuState'].toggled).toEqual([]);
        checkNavMenuItems(4, ['Root', 'Item1', 'Item2', 'Item3']);

        component.toggle(item31);
        fixture.detectChanges();

        expect(component['menuState'].toggled).toEqual([]);
        checkNavMenuItems(4, ['Root', 'Item1', 'Item2', 'Item3']);
      });
    });
    describe('Test selectNode', () => {
      it('Should set the selected Element if defined', () => {
        createComponent({ selected: item31, toggled: [item0, item3] });
        checkNavMenuSelected('Item31');
      });

      it('Should NOT set the selected Element if defined but parent is not Toggled', () => {
        createComponent({ selected: item31, toggled: [item0] });
        checkNavMenuSelected();
      });

      it('Should NOT set the selected Element if NOT defined', () => {
        createComponent({ selected: undefined, toggled: [item0, item3] });
        checkNavMenuSelected();
      });

      it('Should trigger router.navigate if item has a path', () => {
        createComponent();
        // Given
        spyOn(router, 'navigate');
        spyOn(component, 'toggle');

        component.selectNode(item11);

        expect(router.navigate).toHaveBeenCalledWith([item11.path]);
        expect(component.toggle).not.toHaveBeenCalled();
      });
      it('Should call toggle if item has NO path', () => {
        createComponent();
        // Given
        spyOn(router, 'navigate');
        spyOn(component, 'toggle');

        component.selectNode(item3);

        expect(component.toggle).toHaveBeenCalledWith(item3);
        expect(router.navigate).not.toHaveBeenCalled();
      });
    });

    describe('Test isToggled', () => {
      it('Should return true if item is toggled', () => {
        createComponent({ toggled: [item3] });
        expect(component['menuState'].toggled).toEqual([item3]);

        expect(component.isToggled(item3)).toBeTrue();
      });

      it('Should return false if item is NOT toggled', () => {
        createComponent({ toggled: [item2] });
        expect(component['menuState'].toggled).toEqual([item2]);

        expect(component.isToggled(item3)).toBeFalse();
      });

      it('Should return false if item is NOT toggled', () => {
        createComponent({ toggled: [] });
        expect(component['menuState'].toggled).toEqual([]);

        expect(component.isToggled(item3)).toBeFalse();
      });
    });

    describe('Test isSelected', () => {
      it('Should return true if item is selected', () => {
        createComponent({ selected: item3, toggled: [] });
        expect(component['menuState'].selected).toEqual(item3);

        expect(component.isSelected(item3)).toBeTrue();
      });

      it('Should return false if item is NOT selected', () => {
        createComponent({ selected: item2, toggled: [] });
        expect(component['menuState'].selected).toEqual(item2);

        expect(component.isSelected(item3)).toBeFalse();
      });

      it('Should return false if item is NOT selected', () => {
        createComponent({ selected: undefined, toggled: [] });
        expect(component['menuState'].selected).toBeUndefined();

        expect(component.isSelected(item3)).toBeFalse();
      });
    });
  });
});
