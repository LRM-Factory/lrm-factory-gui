import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { BreadcrumbComponent, BreadcrumbService } from 'xng-breadcrumb';
import { ActivatedRoute, Event, NavigationEnd, Router } from '@angular/router';
import { filter, tap } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { BreadcrumbObject } from 'xng-breadcrumb/lib/types';

declare type BreadcrumbRouteData = string | BreadcrumbObject | undefined;

@Component({
  selector: 'lrm-navbar',
  standalone: true,
  imports: [BreadcrumbComponent],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnChanges, OnDestroy {
  /**
   * Subscription for the route event listener, to clean up when destroying the component
   * @private
   */
  private routerSub: Subscription;

  /**
   * The breadcrumb data, from the route configuration
   * @protected
   */
  private breadcrumb: BreadcrumbRouteData;

  /**
   * Custom label to use with the alias option in the route configuration
   */
  @Input() breadcrumbLabel?: string;

  /**
   * Alias used by BreadcrumbService to dynamically set the label
   * @protected
   */
  protected get alias(): string | undefined {
    return typeof this.breadcrumb !== 'object' || !this.breadcrumb.alias
      ? undefined
      : `@${this.breadcrumb.alias}`;
  }

  constructor(
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private breadcrumbService: BreadcrumbService
  ) {
    // Subscribing to the route events to update the breadcrumb component
    this.routerSub = this.router.events
      .pipe(
        filter((event: Event) => event instanceof NavigationEnd),
        tap(() => {
          this.breadcrumb = this.activatedRoute.snapshot.data['breadcrumb'];
          this.updateBreadcrumb();
        })
      )
      .subscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['breadcrumbLabel']) {
      this.updateBreadcrumb();
    }
  }

  ngOnDestroy(): void {
    this.routerSub.unsubscribe();
  }

  updateBreadcrumb(): void {
    // If alias was defined in route configuration, update label dynamically
    if (this.alias) {
      this.breadcrumbService.set(this.alias, this.breadcrumbLabel || '');
    }
  }
}
