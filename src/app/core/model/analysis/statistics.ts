import { AnalysisCategory } from './analysis-category';

export class Statistics {
  constructor(
    public identifier: string,
    public com3tIdentifier: string,
    public type: AnalysisCategory,
    public title: string,
    public name: string,
    public value: string,
    public level: string,
    public description: string
  ) {}
}
