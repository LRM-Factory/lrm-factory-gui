import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileConfigurationComponent } from './file-configuration.component';
import { Component } from '@angular/core';

@Component({
  selector: 'lrm-test-file-configuration',
  standalone: true,
  template: ''
})
class TestFileConfigurationComponent extends FileConfigurationComponent {}

describe('FileConfigurationComponent', () => {
  let component: TestFileConfigurationComponent;
  let fixture: ComponentFixture<TestFileConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFileConfigurationComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestFileConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
