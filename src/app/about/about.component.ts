import { Component, OnInit } from '@angular/core';
import { VERSION } from '../../environments/version';
import { ActuatorHealth } from '../core/model/actuator/actuator-health';
import { ActuatorInfo } from '../core/model/actuator/actuator-info';
import { ActuatorService } from '../core/service/actuator.service';
import { catchError, of } from 'rxjs';
import {
  faHouseMedicalCircleCheck,
  faTriangleExclamation
} from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/free-brands-svg-icons';
import { LrmVersion } from './lrm-version.interface';
import { LrmAppStatus } from '../core/model/actuator/lrm-app-status';
import { tap } from 'rxjs/operators';
import {
  ACTUATOR_HEALTH_ERROR_MSG,
  ACTUATOR_INFO_ERROR_MSG
} from '../core/message/message.constant';
import { HttpErrorResponse } from '@angular/common/http';
import { ModalService } from '../shared/modals/modal.service';

@Component({
  selector: 'lrm-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent implements OnInit {
  statusUp: IconDefinition = faHouseMedicalCircleCheck;
  statusDown: IconDefinition = faTriangleExclamation;

  version: LrmVersion = VERSION;
  actuatorInfo?: ActuatorInfo;
  actuatorHealth: ActuatorHealth = { status: LrmAppStatus.UNKNOWN };

  constructor(
    protected actuatorService: ActuatorService,
    private readonly modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.actuatorService
      .info()
      .pipe(
        tap((result: ActuatorInfo) => (this.actuatorInfo = result)),
        catchError((err: HttpErrorResponse) =>
          of(this.modalService.error(ACTUATOR_INFO_ERROR_MSG, err))
        )
      )
      .subscribe();

    this.actuatorService
      .health()
      .pipe(
        tap((value: ActuatorHealth) => (this.actuatorHealth = value)),
        catchError((err: HttpErrorResponse) =>
          of(this.modalService.error(ACTUATOR_HEALTH_ERROR_MSG, err))
        )
      )
      .subscribe();
  }
}
