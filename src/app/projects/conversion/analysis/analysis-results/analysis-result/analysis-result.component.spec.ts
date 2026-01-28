import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalysisResultComponent } from './analysis-result.component';
import { By } from '@angular/platform-browser';
import { generateRandomAnalysisStatistics } from '../../../../../../testing/utils/analysis-test.utils';
import { AnalysisStatistics } from '../../../../../core/model/analysis/analysis-statistics';

describe('AnalysisResultComponent', () => {
  let component: AnalysisResultComponent;
  let fixture: ComponentFixture<AnalysisResultComponent>;

  let analysisStats: AnalysisStatistics;

  beforeEach(() => {
    analysisStats = generateRandomAnalysisStatistics(3, 3);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnalysisResultComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AnalysisResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the statistics', () => {
    component.statistics = analysisStats;
    fixture.detectChanges();

    const statisticsElmts = fixture.debugElement.queryAll(By.css('tbody tr:not(.line-separator)'));
    const emptyMsgEls = fixture.debugElement.queryAll(By.css('.empty-content'));

    expect(statisticsElmts.length).toEqual(9);
    expect(emptyMsgEls).toHaveSize(0);
  });

  it('should display the empty message', () => {
    component.statistics = new AnalysisStatistics([], [], []);
    fixture.detectChanges();

    const statisticsElmts = fixture.debugElement.queryAll(By.css('tbody tr:not(.line-separator)'));
    const emptyMsgEls = fixture.debugElement.queryAll(By.css('.empty-content'));

    expect(statisticsElmts.length).toEqual(0);
    expect(emptyMsgEls.length).toEqual(3);
    expect(emptyMsgEls.every(el => el.nativeElement.innerText === 'No results yet')).toBeTrue();
  });
});
