import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { Platform } from '../../../types';
import { PlatformActions } from './platform.actions';

export interface PlatformState extends EntityState<Platform> {
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

export const platformAdapter = createEntityAdapter<Platform>({
  selectId: (p) => p._id,
});

export const initialPlatformState: PlatformState = platformAdapter.getInitialState({
  loaded: false,
  loading: false,
  error: null,
});

export const platformReducer = createReducer(
  initialPlatformState,

  on(PlatformActions.loadPlatforms, (state) => ({
    ...state, loading: true, error: null,
  })),

  on(PlatformActions.loadPlatformsSuccess, (state, { platforms }) =>
    platformAdapter.upsertMany(platforms, { ...state, loaded: true, loading: false })
  ),

  on(PlatformActions.loadPlatformsFailure, (state, { error }) => ({
    ...state, loading: false, error,
  })),
);
