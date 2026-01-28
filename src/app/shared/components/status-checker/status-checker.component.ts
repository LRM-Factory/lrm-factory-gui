import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  Optional,
  Output,
  SimpleChanges
} from '@angular/core';
import { IStatusCheckerService, StatusCheckerService } from './status-checker.service';
import { StatusChecker } from './status-checker';
import { tap } from 'rxjs/operators';
import { interval, Observable, of, startWith, Subscription, switchMap } from 'rxjs';
import { unsubscribe } from '../../../core/utils/rxjs.utils';
import { IStatus } from './status.interface';

@Component({
  selector: 'lrm-status-checker',
  standalone: true,
  imports: [],
  templateUrl: './status-checker.component.html',
  styleUrl: './status-checker.component.scss'
})
export class StatusCheckerComponent implements OnChanges, OnDestroy {
  response?: StatusChecker;
  sub?: Subscription;

  @Input() identifier: string | undefined;
  @Input() requestedStatus?: IStatus;
  @Input() refreshInterval?: number;
  @Input() hideMessage?: boolean;

  @Output() resultChange: EventEmitter<StatusChecker | null> =
    new EventEmitter<StatusChecker | null>();

  constructor(
    @Optional()
    @Inject(StatusCheckerService)
    private readonly statusCheckerService: IStatusCheckerService
  ) {}

  ngOnChanges(simpleChanges: SimpleChanges): void {
    if (simpleChanges['identifier'] || simpleChanges['requestedStatus']) {
      this.checkStatus();
    }
  }

  ngOnDestroy(): void {
    unsubscribe(this.sub);
  }

  checkStatus(): void {
    // Close any ongoing subscription
    unsubscribe(this.sub);
    // Create timer if this.refreshInterval is defined, including an initial call
    const timer: Observable<unknown> =
      !!this.refreshInterval && this.refreshInterval > 0
        ? interval(this.refreshInterval).pipe(startWith(0))
        : of(undefined);

    this.sub = timer
      .pipe(
        switchMap(() => this.canRun()),
        tap((response: StatusChecker | undefined) => {
          this.response = response;
          this.resultChange.emit(response);
        })
      )
      .subscribe();
  }
  canRun(): Observable<StatusChecker | undefined> {
    return this.statusCheckerService &&
      this.identifier &&
      !!this.requestedStatus?.stage &&
      !!this.requestedStatus.status
      ? this.statusCheckerService.canRun(this.identifier, this.requestedStatus)
      : of(undefined);
  }
}
