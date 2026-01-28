import { Component, Input } from '@angular/core';
import { AnalysisUnmappedVariable } from '../../../../core/model/analysis/analysis-unmapped-variable';
import { AnalysisUnknownVariable } from '../../../../core/model/analysis/analysis-unknown-variable';

@Component({
  selector: 'lrm-analysis-unresolved-result',
  templateUrl: './analysis-unresolved-result.component.html',
  styleUrl: './analysis-unresolved-result.component.scss'
})
export class AnalysisUnresolvedResultComponent {
  @Input() unmappedStatistics?: AnalysisUnmappedVariable[] | AnalysisUnknownVariable[];

  showName(): boolean {
    const name = this.unmappedStatistics?.length
      ? (this.unmappedStatistics[0] as AnalysisUnmappedVariable).name
      : undefined;
    return !!name;
  }

  getName(stat: AnalysisUnknownVariable): string {
    return (stat as AnalysisUnmappedVariable).name;
  }
}
