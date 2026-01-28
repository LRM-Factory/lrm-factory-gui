import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarComponent } from './navbar.component';
import { Component } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { BreadcrumbService } from 'xng-breadcrumb';

@Component({
  selector: 'lrm-test-wrapper',
  template: ` <lrm-navbar [breadcrumbLabel]="customLabel"></lrm-navbar> `
})
class TestWrapperComponent {
  customLabel?: string;
}

@Component({
  selector: 'lrm-test-route1',
  template: '<div>ok route 1</div>'
})
class TestRoute1Component {}

describe('NavbarComponent', () => {
  let component: TestWrapperComponent;
  let fixture: ComponentFixture<TestWrapperComponent>;

  let breadcrumbService: BreadcrumbService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NavbarComponent,
        RouterTestingModule.withRoutes([
          {
            path: 'route1',
            component: TestRoute1Component
          }
        ])
      ],
      declarations: [TestWrapperComponent, TestRoute1Component]
    });
    breadcrumbService = TestBed.inject(BreadcrumbService);

    spyOn(breadcrumbService, 'set');

    fixture = TestBed.createComponent(TestWrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const rootBar = fixture.debugElement.query(By.css('xng-breadcrumb'));
    expect(rootBar).toBeTruthy();
  });
});
