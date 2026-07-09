import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { HttpClient, HttpParams } from '@angular/common/http';
import { of } from 'rxjs';
import { switchMap, map, catchError, withLatestFrom, filter } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Platform } from '../../../types';
import { PlatformActions } from './platform.actions';
import { selectPlatformsLoaded } from './platform.selectors';

@Injectable()
export class PlatformEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private http = inject(HttpClient);

  loadPlatforms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlatformActions.loadPlatforms),
      withLatestFrom(this.store.select(selectPlatformsLoaded)),
      // Skip HTTP if already loaded AND we aren't querying specific platform IDs
      filter(([action, loaded]) => {
        if (action.ids && action.ids.length > 0) return true;
        return !loaded;
      }),
      switchMap(([action]) => {
        let params = new HttpParams();

        // --- Targeted fetch: send as ?ids=id1,id2,id3 ---
        if (action.ids && action.ids.length > 0) {
          params = params.set('ids', action.ids.join(','));
          params = params.set('limit', action.ids.length.toString());
        } else if (action.limit) {
          // --- General fetch: limit only ---
          params = params.set('limit', action.limit.toString());
        }

        return this.http.get<any>(`${environment.apiUrl}/platforms`, { params }).pipe(
          map((response) => {
            if (response && response.success) {
              const data: Platform[] = Array.isArray(response.result)
                ? response.result
                : response.result?.data ?? [];
              return PlatformActions.loadPlatformsSuccess({ platforms: data });
            }
            return PlatformActions.loadPlatformsFailure({ error: 'Failed to load platforms' });
          }),
          catchError((err) =>
            of(PlatformActions.loadPlatformsFailure({ error: err?.message || 'Network error' }))
          )
        );
      })
    )
  );
}
