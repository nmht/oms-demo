import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { MasterStatus } from '../../../types';
import { MasterStatusActions } from './master-status.actions';

export interface MasterStatusState extends EntityState<MasterStatus> {
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

export const masterStatusAdapter = createEntityAdapter<MasterStatus>({
  selectId: (s) => s._id,
});

export const initialMasterStatusState: MasterStatusState = masterStatusAdapter.getInitialState({
  loaded: false,
  loading: false,
  error: null,
});

export const masterStatusReducer = createReducer(
  initialMasterStatusState,

  on(MasterStatusActions.loadMasterStatuses, (state) => ({
    ...state, loading: true, error: null,
  })),

  on(MasterStatusActions.loadMasterStatusesSuccess, (state, { statuses }) =>
    masterStatusAdapter.setAll(statuses, { ...state, loaded: true, loading: false })
  ),

  on(MasterStatusActions.loadMasterStatusesFailure, (state, { error }) => ({
    ...state, loading: false, error,
  })),
);
