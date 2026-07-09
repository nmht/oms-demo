import { createFeatureSelector, createSelector } from '@ngrx/store';
import { StoreState } from './store.state';

export const selectStoreFeature = createFeatureSelector<StoreState>('store');

export const selectCurrentStore = createSelector(
  selectStoreFeature,
  (state) => state.currentStore
);

export const selectUserStores = createSelector(
  selectStoreFeature,
  (state) => state.userStores
);

export const selectInitStore = createSelector(
  selectStoreFeature,
  (state) => state.initStore
);

export const selectInitStoreLoading = createSelector(
  selectStoreFeature,
  (state) => state.loadingInitStore
);

export const selectStoreError = createSelector(
  selectStoreFeature,
  (state) => state.error
);
