import { ActivatedRoute, Data } from '@angular/router';

/**
 * Extracts the data from the route snapshot.
 * If nthChild is provided, will take the data from the nth-child of source route
 *
 * Will return an empty object if no data was found
 *
 * @param activatedRoute the given route
 * @param nthChild the nth-child to extract the data from
 */
export const getDataFromRoute = (activatedRoute: ActivatedRoute | null, nthChild = 0): Data => {
  let routeToConsider: ActivatedRoute | null = activatedRoute;

  // Find the n-child
  while (routeToConsider && nthChild > 0) {
    routeToConsider = routeToConsider.firstChild;
    nthChild--;
  }
  // Return the data or an empty object
  return routeToConsider?.snapshot?.data ? routeToConsider.snapshot.data : {};
};
