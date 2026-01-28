import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('Test service: Toast Service', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService]
    });
    service = TestBed.inject(ToastService);
  });

  it('should return the toasts', () => {
    // Given the service has 3 toasts
    service.show('First');
    service.show('Second');
    service.show('Third');

    // When requesting all the toasts
    const toasts = service.getToasts();

    expect(toasts).toEqual([
      { body: 'First', header: '', delay: 5000 },
      { body: 'Second', header: '', delay: 5000 },
      { body: 'Third', header: '', delay: 5000 }
    ]);
  });
  it('should add a success toast', () => {
    service.success('Success1');
    expect(service.getToasts()).toEqual([
      {
        body: 'Success1',
        header: '',
        delay: 5000,
        className: 'bg-success text-light'
      }
    ]);
  });
  it('should add a error toast', () => {
    service.error('Error1');
    expect(service.getToasts()).toEqual([
      {
        body: 'Error1',
        header: '',
        delay: 5000,
        className: 'bg-danger text-light'
      }
    ]);
  });
  it('should remove the toast', () => {
    service.show('Toast1');
    service.show('ToastToRemove');
    service.show('Toast3');
    const toasts = service.getToasts();

    expect(toasts).toHaveSize(3);

    const toastToRemove = toasts.find(t => t.body === 'ToastToRemove');

    if (toastToRemove) {
      service.hide(toastToRemove);
    } else {
      fail();
    }
    expect(service.getToasts()).toHaveSize(2);
  });
});
