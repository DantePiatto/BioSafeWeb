import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { Grupo } from '../domain/grupo.model';
import { Parametro } from '../../../core/models/parametro.model';

export const GruposActions = createActionGroup({
  source: 'Grupos',
  events: {
    Init: emptyProps(),
    Refresh: emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),
    'Toggle Include Inactive': props<{ includeInactive: boolean }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Grupo[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Create': props<{ payload: any }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string; messages?: string[] }>(),

    'Update': props<{ id: string; payload: any }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string; messages?: string[] }>(),

    'Delete': props<{ id: string }>(),
    'Delete Success': props<{ message: string }>(),
    'Delete Failure': props<{ message: string; messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Grupo }>(),

    'Clear Form': emptyProps(),

    'Get Tipo Seleccion': emptyProps(),
    'Get Tipo Seleccion Success': props<{ parametrosList: Parametro[] }>(),
    'Get Tipo Seleccion Failure': props<{ error: string }>(),
  },
});
