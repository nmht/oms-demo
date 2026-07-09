import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Platform } from '../../../types';

export const PlatformActions = createActionGroup({
  source: 'Platform',
  events: {
    'Load Platforms': props<{ ids?: string[]; limit?: number }>(),
    'Load Platforms Success': props<{ platforms: Platform[] }>(),
    'Load Platforms Failure': props<{ error: string }>(),
  },
});
