import { createReducer, on } from '@ngrx/store';
import { StoreActions } from './store.actions';
import { StoreState, initialStoreState } from './store.state';

const STORAGE_KEY = 'selectedStore';

function persistStore(store: any): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {}
}

function loadPersistedStore(): any | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

const persisted = loadPersistedStore();

export const storeReducer = createReducer(
  { ...initialStoreState, currentStore: persisted },

  on(StoreActions.selectStore, (state, { store }) => {
    persistStore(store);
    return { ...state, currentStore: store };
  }),

  on(StoreActions.setUserStores, (state, { stores }) => {
    let currentStore = state.currentStore;
    // If current store is not in the new list, default to the first
    if (!currentStore || !stores.find((s) => s.id === currentStore!.id)) {
      currentStore = stores.length > 0 ? stores[0] : null;
      if (currentStore) persistStore(currentStore);
    }
    return { ...state, userStores: stores, currentStore };
  }),

  on(StoreActions.clearCurrentStore, (state) => {
    localStorage.removeItem(STORAGE_KEY);
    return { ...state, currentStore: null, userStores: [], initStore: null, error: null };
  }),

  on(StoreActions.loadInitStore, (state) => ({
    ...state, loadingInitStore: true, error: null,
  })),

  on(StoreActions.loadInitStoreSuccess, (state, { initStore }) => ({
    ...state, initStore, loadingInitStore: false,
  })),

  on(StoreActions.loadInitStoreFailure, (state, { error }) => ({
    ...state, error, loadingInitStore: false, initStore: null,
  })),
);
