import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { ToastsComponent } from './toasts.component';
import { Component, DebugElement } from '@angular/core';
import { ToastService } from '../toast.service';
import { By } from '@angular/platform-browser';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'lrm-test-toasts',
  template: '<lrm-toasts aria-live="polite" aria-atomic="true"></lrm-toasts>'
})
class TestToastsComponent {
  constructor(public readonly toastService: ToastService) {}

  show(): void {
    this.toastService.show('Simple toast', '');
  }

  success(): void {
    this.toastService.success('Success toast', '');
  }

  error(): void {
    this.toastService.error('Success toast', '');
  }
}
describe('ToastsComponent', () => {
  let component: TestToastsComponent;
  let fixture: ComponentFixture<TestToastsComponent>;

  let service: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastsComponent],
      providers: [ToastService],
      declarations: [TestToastsComponent]
    }).compileComponents();

    service = TestBed.inject(ToastService);

    fixture = TestBed.createComponent(TestToastsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const getRenderedToasts = (): DebugElement[] =>
    fixture.debugElement.queryAll(By.directive(NgbToast));
  const expectNToastsOpen = (n: number): DebugElement[] => {
    const toasts = getRenderedToasts();
    expect(component.toastService.getToasts()).toHaveSize(n);
    expect(toasts).toHaveSize(n);
    return toasts;
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Test open / hide', () => {
    it('should open 1 toast', () => {
      // Given we have NO Toasts yet
      expectNToastsOpen(0);

      // When we open a toast from the component
      component.show();
      fixture.detectChanges();

      // Then we should have 1 toast displayed
      const toasts = expectNToastsOpen(1);
      expect(toasts[0].nativeElement.innerText).toEqual('Simple toast');
    });
    it('should open multiple toasts', () => {
      // Given we have NO Toasts yet
      expectNToastsOpen(0);

      // When we open 3 toasts from the component
      component.show();
      component.show();
      component.show();

      fixture.detectChanges();

      // Then we should have 3 toasts displayed
      const toasts = expectNToastsOpen(3);
      expect(toasts.every(t => t.nativeElement.innerText === 'Simple toast')).toBeTrue();
    });
    it('should close after minimal delay', fakeAsync(() => {
      // Given the default delay is 20
      spyOn(service, 'getDefaultDelay').and.returnValue(20);

      // When we open 3 toasts from the component
      component.show();
      component.show();
      component.show();
      fixture.detectChanges();

      expectNToastsOpen(3);

      // Then after a delay we should have no more toaster open
      tick(200);
      fixture.detectChanges();
      expectNToastsOpen(0);
    }));
  });
  it('should open the success toast', () => {
    component.success();
    fixture.detectChanges();

    const [successToast] = expectNToastsOpen(1);
    expect(successToast.nativeElement.innerText).toEqual('Success toast');
    expect(successToast.nativeElement.classList.contains('bg-success')).toBeTrue();
    expect(successToast.nativeElement.classList.contains('text-light')).toBeTrue();
  });
  it('should open the error toast', () => {
    component.error();
    fixture.detectChanges();

    const [successToast] = expectNToastsOpen(1);
    expect(successToast.nativeElement.innerText).toEqual('Success toast');
    expect(successToast.nativeElement.classList.contains('bg-danger')).toBeTrue();
    expect(successToast.nativeElement.classList.contains('text-light')).toBeTrue();
  });
});
