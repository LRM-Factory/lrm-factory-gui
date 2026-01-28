import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { StepStatus } from './step-status';

export class Step {
  private active = false;

  constructor(
    public name: string,
    public label: string,
    public icon: IconDefinition,
    public overrides?: Map<string, Step>, // Steps that will replace this step depending on its state (in progress, done, error)
    public status?: StepStatus
  ) {}

  isActive(): boolean {
    return this.active;
  }

  setActive(active: boolean): void {
    this.active = active;
  }

  getStatus(): StepStatus | undefined {
    return this.status;
  }

  setStatus(status: StepStatus | undefined): void {
    this.status = status;
  }

  getOverrideByStatus(status: string): Step | undefined {
    return this.overrides?.get(status) ?? this;
  }
}
