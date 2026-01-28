import { DebugElement, InjectionToken, Type } from '@angular/core';

export function mockService<T>(
  service: Type<T> | InjectionToken<T>,
  name: string,
  methods?: string[]
) {
  return {
    provide: service,
    useValue: methods ? jasmine.createSpyObj(name, methods) : jasmine.createSpy(name)
  };
}

export function elementHasClass(debugElement: DebugElement, className: string): boolean {
  return debugElement.nativeElement.classList.contains(className);
}
