import { Component, Input } from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { AnalysisStatistics } from '../../../../../core/model/analysis/analysis-statistics';
import { AnalysisCategory } from '../../../../../core/model/analysis/analysis-category';

@Component({
  selector: 'lrm-analysis-result',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet],
  templateUrl: './analysis-result.component.html',
  styleUrl: './analysis-result.component.scss'
})
export class AnalysisResultComponent {
  readonly StatisticTypeLabels = new Map<AnalysisCategory, string>([
    [AnalysisCategory.METADATA_STATISTICS, 'METADATA STATISTICS'],
    [AnalysisCategory.PATTERN_STATISTICS, 'PATTERN STATISTICS'],
    [AnalysisCategory.REQUIREMENT_STATISTICS, 'REQUIREMENTS STATISTICS']
  ]);

  @Input() statistics?: AnalysisStatistics;
}
