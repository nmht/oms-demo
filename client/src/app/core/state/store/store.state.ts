import { Store } from '../../services/store.service';

export interface StoreState {
  currentStore: Store | null;
  userStores: Store[];
  initStore: any | null;
  loadingInitStore: boolean;
  error: string | null;
}

export const initialStoreState: StoreState = {
  currentStore: null,
  userStores: [],
  initStore: null,
  loadingInitStore: false,
  error: null,
};
