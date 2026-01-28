import { NgModule } from '@angular/core';
import { AboutComponent } from './about.component';
import { AboutRoutingModule } from './about-routing.module';
import { AsyncPipe } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@NgModule({
  imports: [AboutRoutingModule, AsyncPipe, FaIconComponent],
  declarations: [AboutComponent],
  exports: [AboutComponent]
})
export class AboutModule {}
