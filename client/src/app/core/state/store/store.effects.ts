import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { switchMap, map, catchError, tap, withLatestFrom, filter } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { StoreActions } from './store.actions';
import { MasterStatusActions } from '../master-status/master-status.actions';
import { selectInitStore } from './store.selectors';

@Injectable()
export class StoreEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private http = inject(HttpClient);

  loadInitStore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StoreActions.loadInitStore),
      withLatestFrom(this.store.select(selectInitStore)),
      // Skip if init store is already loaded
      filter(([, initStore]) => !initStore),
      switchMap(() =>
        this.http.get<any>(`${environment.apiUrl}/users/me/init-store`).pipe(
          map((response) => {
            if (response && response.success) {
              return StoreActions.loadInitStoreSuccess({ initStore: response.result ?? null });
            }
            return StoreActions.loadInitStoreFailure({
              error: response?.message || 'Failed to load init store',
            });
          }),
          catchError((err) =>
            of(StoreActions.loadInitStoreFailure({ error: err?.message || 'Network error' }))
          )
        )
      )
    )
  );

  /** After init-store loads, automatically set user stores from the result. */
  initStoreSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StoreActions.loadInitStoreSuccess),
      tap(({ initStore }) => {
        if (initStore?.store) {
          const store = { ...initStore.store, id: initStore.store._id };
          this.store.dispatch(StoreActions.setUserStores({ stores: [store] }));
        }
      })
    ),
    { dispatch: false }
  );

  /** When a store is selected, fire the flag-update side effect via HTTP directly. */
  selectStore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StoreActions.selectStore),
      tap(({ store }) => {
        this.http
          .patch(
            `${environment.apiUrl}/users/me/assigned-stores/${store.id}/flags`,
            { is_latest_operated: true }
          )
          .subscribe();
      })
    ),
    { dispatch: false }
  );
}
