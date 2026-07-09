import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { MasterStatus } from '../../../types';

export const MasterStatusActions = createActionGroup({
  source: 'MasterStatus',
  events: {
    'Load Master Statuses': emptyProps(),
    'Load Master Statuses Success': props<{ statuses: MasterStatus[] }>(),
    'Load Master Statuses Failure': props<{ error: string }>(),
  },
});
