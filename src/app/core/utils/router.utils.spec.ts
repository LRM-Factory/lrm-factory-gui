import { ActivatedRoute } from '@angular/router';
import { getDataFromRoute } from './router.utils';

describe('Test getDataFromRoute', () => {
  let route: ActivatedRoute;

  beforeEach(() => {
    route = {
      snapshot: {
        data: {
          myData: 'Level 0 Data'
        }
      },
      firstChild: {
        snapshot: {
          data: {
            myData: 'Level 1 Data'
          }
        },

        firstChild: {
          firstChild: {
            snapshot: {
              data: {
                myData: 'Level 3 Data'
              }
            }
          }
        }
      }
    } as unknown as ActivatedRoute;
  });

  it('Should return the data from the 3th child', () => {
    expect(getDataFromRoute(route, 3)).toEqual({ myData: 'Level 3 Data' });
  });

  it('Should return the data from the root', () => {
    expect(getDataFromRoute(route)).toEqual({ myData: 'Level 0 Data' });
  });

  it('Should return empty object', () => {
    expect(getDataFromRoute(null)).toEqual({});
    expect(getDataFromRoute({} as unknown as ActivatedRoute)).toEqual({});
    expect(
      getDataFromRoute({
        snapshot: {
          data: undefined
        }
      } as unknown as ActivatedRoute)
    ).toEqual({});
    expect(
      getDataFromRoute({
        snapshot: {
          data: {}
        }
      } as unknown as ActivatedRoute)
    ).toEqual({});
  });
});
