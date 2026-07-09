import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { switchMap, map, catchError, withLatestFrom, filter } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { MasterStatus } from '../../../types';
import { MasterStatusActions } from './master-status.actions';
import { selectMasterStatusesLoaded } from './master-status.selectors';

@Injectable()
export class MasterStatusEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private http = inject(HttpClient);

  loadMasterStatuses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MasterStatusActions.loadMasterStatuses),
      withLatestFrom(this.store.select(selectMasterStatusesLoaded)),
      // Skip HTTP if already loaded
      filter(([, loaded]) => !loaded),
      switchMap(() =>
        this.http.get<any>(`${environment.apiUrl}/master-statuses`).pipe(
          map((response) => {
            if (response && response.success) {
              const data: MasterStatus[] = Array.isArray(response.result)
                ? response.result
                : response.result?.data ?? [];
              return MasterStatusActions.loadMasterStatusesSuccess({ statuses: data });
            }
            return MasterStatusActions.loadMasterStatusesFailure({ error: 'Failed to load statuses' });
          }),
          catchError((err) =>
            of(MasterStatusActions.loadMasterStatusesFailure({ error: err?.message || 'Network error' }))
          )
        )
      )
    )
  );
}
