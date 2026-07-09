import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Store } from '../../services/store.service';

export const StoreActions = createActionGroup({
  source: 'Store',
  events: {
    'Select Store': props<{ store: Store }>(),
    'Set User Stores': props<{ stores: Store[] }>(),
    'Clear Current Store': emptyProps(),

    'Load Init Store': emptyProps(),
    'Load Init Store Success': props<{ initStore: any }>(),
    'Load Init Store Failure': props<{ error: string }>(),
  },
});
