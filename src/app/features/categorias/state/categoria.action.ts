import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { Categoria } from '../domain/categoria.model';

export const CategoriasActions = createActionGroup({
  source: 'Categorias',
  events: {
    Init: emptyProps(),
    Refresh: emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),
    'Toggle Include Inactive': props<{ includeInactive: boolean }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Categoria[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Create': props<{ formData: FormData }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string; messages?: string[] }>(),

    'Update': props<{ formData: FormData }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string; messages?: string[] }>(),

    'Delete': props<{ id: string }>(),
    'Delete Success': props<{ message: string }>(),
    'Delete Failure': props<{ message: string; messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Categoria }>(),

    'Clear Form': emptyProps(),
  },
});
