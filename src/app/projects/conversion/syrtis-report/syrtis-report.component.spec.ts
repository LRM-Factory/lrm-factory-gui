import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SyrtisReportComponent } from './syrtis-report.component';
import { mockService } from '../../../../testing/utils/test.utils';
import { SyrtisService } from '../../../core/service/syrtis.service';
import { of } from 'rxjs';
import { SyrtisImportReport } from './syrtis-import-report';
import { SyrtisImportStatus } from './syrtis-import-status';
import { By } from '@angular/platform-browser';
import { NavbarComponent } from '../../../navbar/navbar.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { Project } from '../../../core/model/project/project';

describe('SyrtisReportComponent', () => {
  let component: SyrtisReportComponent;
  let fixture: ComponentFixture<SyrtisReportComponent>;

  let syrtisService: jasmine.SpyObj<SyrtisService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent, RouterTestingModule, FaIconComponent],
      declarations: [SyrtisReportComponent],
      providers: [mockService(SyrtisService, 'SyrtisService', ['getSyrtisImport'])]
    }).compileComponents();

    syrtisService = TestBed.inject(SyrtisService) as jasmine.SpyObj<SyrtisService>;
    syrtisService.getSyrtisImport.and.returnValue(
      of(new SyrtisImportReport('report1', SyrtisImportStatus.COMPLETED, 'testing', 4, 3))
    );

    fixture = TestBed.createComponent(SyrtisReportComponent);
    component = fixture.componentInstance;
    component.project = new Project('projectId');
    component.project.syrtisImportIdentifier = 'syrtisIdentifier';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.debugElement.query(By.css('table tbody'))).toBeTruthy();
  });

  it('should refresh when clicking on the refresh button', () => {
    expect(syrtisService.getSyrtisImport).toHaveBeenCalledTimes(1);
    component.syrtisReport = new SyrtisImportReport(
      'syrtisReport',
      SyrtisImportStatus.IMPORTING,
      'MessageReport',
      3,
      4
    );
    component.refreshing = true;
    const button = fixture.debugElement.query(By.css('button.btn.btn-sm.btn-primary'));
    button.triggerEventHandler('click', null);
    expect(syrtisService.getSyrtisImport).toHaveBeenCalledTimes(2);
    expect(component.syrtisReport.status).toBe(SyrtisImportStatus.COMPLETED);
    expect(component.refreshing).toBeFalse();
  });

  it('should NOT refresh when clicking on the refresh button if syrtisImportIdentifier is not defined', () => {
    expect(syrtisService.getSyrtisImport).toHaveBeenCalledTimes(1);
    if (component.project) {
      component.project.syrtisImportIdentifier = undefined;
      component.syrtisReport = new SyrtisImportReport(
        'syrtisReport',
        SyrtisImportStatus.IMPORTING,
        'MessageReport',
        3,
        4
      );
      const button = fixture.debugElement.query(By.css('button.btn.btn-sm.btn-primary'));
      button.triggerEventHandler('click', null);
      expect(syrtisService.getSyrtisImport).toHaveBeenCalledTimes(1);
      expect(component.syrtisReport).toBeUndefined();
      expect(component.refreshing).toBeFalsy();
    } else {
      fail('Component project should be defined');
    }
  });
});
