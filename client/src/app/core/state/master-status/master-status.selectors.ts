import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MasterStatusState, masterStatusAdapter } from './master-status.reducer';

export const selectMasterStatusFeature =
  createFeatureSelector<MasterStatusState>('masterStatus');

const { selectAll, selectEntities } = masterStatusAdapter.getSelectors();

export const selectAllMasterStatuses = createSelector(
  selectMasterStatusFeature,
  selectAll
);

export const selectMasterStatusEntities = createSelector(
  selectMasterStatusFeature,
  selectEntities
);

export const selectMasterStatusesLoaded = createSelector(
  selectMasterStatusFeature,
  (state) => state.loaded
);

/** Factory selector — returns statuses for a given category, e.g. 'ORDER_STATUS'. */
export const selectMasterStatusesByCategory = (category: string) =>
  createSelector(selectAllMasterStatuses, (statuses) =>
    statuses.filter((s) => s.category === category && s.isActive)
  );
