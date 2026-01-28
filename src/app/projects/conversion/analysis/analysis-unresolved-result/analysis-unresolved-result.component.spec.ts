import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalysisUnresolvedResultComponent } from './analysis-unresolved-result.component';
import { By } from '@angular/platform-browser';
import { AnalysisUnmappedVariable } from '../../../../core/model/analysis/analysis-unmapped-variable';
import { AnalysisUnmappedValue } from '../../../../core/model/analysis/analysis-unmapped-value';

describe('AnalysisUnmappedResultComponent', () => {
  let component: AnalysisUnresolvedResultComponent;
  let fixture: ComponentFixture<AnalysisUnresolvedResultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnalysisUnresolvedResultComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(AnalysisUnresolvedResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.debugElement.query(By.css('table tbody')).nativeElement.innerText).toEqual(
      'No results yet'
    );
  });

  it('should render the table', () => {
    // Given the unmapped statistics:
    component.unmappedStatistics = [
      new AnalysisUnmappedVariable('code1', 'firstVar', 2, [
        new AnalysisUnmappedValue('code1Ex1', 'Code 1 First value'),
        new AnalysisUnmappedValue('code1Ex2', 'Code 1 Second value'),
        new AnalysisUnmappedValue('code1Ex3', 'Code 1 Third value')
      ]),
      new AnalysisUnmappedVariable('code2', 'SecondVar', 0),
      new AnalysisUnmappedVariable('code3', 'ThirdVar', 1, [
        new AnalysisUnmappedValue('code3Ex1', 'Code 3 First value')
      ])
    ];

    // When component updates
    fixture.detectChanges();

    // Then there should be 3 rows in the main table body and 4 rows in total in the examples sub tables
    expect(fixture.debugElement.queryAll(By.css('#lrmUnmappedVariableTable > tr')).length).toEqual(
      3
    );
    // Sub tables containing the examples, to be displayed in the dropdowns
    expect(
      fixture.debugElement.queryAll(By.css('#lrmUnmappedVariableTable tr tbody tr')).length
    ).toEqual(4);
  });
});
