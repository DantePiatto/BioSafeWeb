import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PaginationResults, SortDir } from '@core/models';
import { Sucursal } from '@features/sucursales/domain/sucursal.model';
import { UsuarioAdministradorSucursal } from '@features/asignarUsuario/domain/sucursal-usuarios.model';

export const SucursalesActions = createActionGroup({
  source: 'Sucursales',
  events: {
    'Init': props<{ restauranteId: string }>(),
    'Refresh': emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Sucursal[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Create ': props<{ payload: any }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string, messages?: string[] }>(),

    'Update': props<{ payload: any }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string, messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Sucursal }>(),

    'Clear Form': emptyProps(),

    // Administradores Sucursald
    'Change Page Admin Sucursal': props<{ page: number }>(),
    'Change Page Size Admin Sucursal': props<{ pageSize: number }>(),
    'Change Sort Admin Sucursal': props<{ sort?: string; dir?: 'asc' | 'desc' }>(),
    'Change Search Admin Sucursal': props<{ search: string }>(),
  }
});
