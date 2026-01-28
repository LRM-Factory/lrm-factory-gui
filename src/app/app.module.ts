import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';
import { LeftSidebarComponent } from './left-sidebar/left-sidebar.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NavMenuComponent } from './shared/components/nav-menu/nav-menu.component';
import { ToastsComponent } from './shared/toast/toasts/toasts.component';
import { FileSaver } from './core/service/file-saver.interface';
import { FileSaverService } from './core/service/file-saver.service';

@NgModule({
  imports: [
    BrowserModule,
    AppRoutingModule,
    NgbModule,
    HttpClientModule,
    FontAwesomeModule,
    NavMenuComponent,
    ToastsComponent
  ],
  declarations: [AppComponent, LeftSidebarComponent],
  providers: [
    {
      provide: FileSaver,
      useClass: FileSaverService
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
