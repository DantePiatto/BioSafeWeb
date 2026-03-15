import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { Cliente } from '../domain/cliente.model';

export const ClientesActions = createActionGroup({
  source: 'Clientes',
  events: {
    Init: emptyProps(),
    Refresh: emptyProps(),
    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Cliente[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),
  }
});
