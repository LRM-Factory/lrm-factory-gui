import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SimpleConfirmModalComponent } from './simple-confirm-modal.component';
import { NgbActiveModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { of } from 'rxjs';

describe('SimpleConfirmModalComponent', () => {
  let component: SimpleConfirmModalComponent;
  let fixture: ComponentFixture<SimpleConfirmModalComponent>;

  let modalService: NgbActiveModal;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NgbModalModule, SimpleConfirmModalComponent],
      providers: [NgbActiveModal],
      declarations: []
    });
    fixture = TestBed.createComponent(SimpleConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    modalService = TestBed.inject(NgbActiveModal);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Should perform action and close', waitForAsync(() => {
    const spyAction = jasmine.createSpy('spyAction');
    spyOn(modalService, 'dismiss');

    component.action = () => {
      spyAction();
      return of({});
    };

    component.performAction();

    expect(spyAction).toHaveBeenCalledTimes(1);
    expect(modalService.dismiss).toHaveBeenCalledWith('Action done');
  }));

  it('Should perform default action and close', waitForAsync(() => {
    spyOn(modalService, 'dismiss');

    component.performAction();

    expect(modalService.dismiss).toHaveBeenCalledWith('Action done');
  }));
});
