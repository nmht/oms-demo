import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PlatformState, platformAdapter } from './platform.reducer';

export const selectPlatformFeature = createFeatureSelector<PlatformState>('platform');

const { selectAll, selectEntities } = platformAdapter.getSelectors();

export const selectAllPlatforms = createSelector(selectPlatformFeature, selectAll);

export const selectPlatformEntities = createSelector(selectPlatformFeature, selectEntities);

export const selectPlatformsLoaded = createSelector(
  selectPlatformFeature,
  (state) => state.loaded
);

export const selectPlatformsLoading = createSelector(
  selectPlatformFeature,
  (state) => state.loading
);
