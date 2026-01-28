import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MigrationReportComponent } from './migration-report.component';
import { MigrationStatistics } from '../../../../core/model/migration/migration-statistics';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

describe('MigrationReportComponent', () => {
  let component: MigrationReportComponent;
  let fixture: ComponentFixture<MigrationReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MigrationReportComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(MigrationReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should generate the table body', () => {
    // Given there are 4 stats
    const stats: MigrationStatistics[] = [
      { title: 'MigStats1', type: 'info', value: '46', description: 'stats1', batchNumber: 0 },
      { title: 'MigStats2', type: 'other', value: 'abc', description: 'stats2', batchNumber: 45 },
      { title: 'MigStats3', type: 'info', value: '654', description: 'stats3', batchNumber: 987 },
      { title: 'MigStats4', type: 'info', value: '001', description: 'stats4', batchNumber: 145 }
    ];

    // When rendering the component
    component.stats = stats;
    fixture.detectChanges();

    // Then we should get all the rows
    const rows = fixture.debugElement.queryAll(By.css('table tbody tr'));
    expect(rows.length).toEqual(4);
    rows.every((r: DebugElement, index: number) => {
      expect(r.nativeElement.innerText).toContain(stats[index].title);
    });
  });
});
