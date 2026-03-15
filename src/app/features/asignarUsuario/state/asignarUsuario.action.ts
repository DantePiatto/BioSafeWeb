import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse } from '../domain/sucursal-usuarios.model';

export const AsignarUsuarioActions = createActionGroup({
  source: 'AsignarUsuario',
  events: {
    'Init': props<{ entidadId: string }>(),
    'Refresh': emptyProps(),

    // Administradores Sucursald
    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: UsuarioAdministradorSucursal[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    // Acciones de asignacion
    'Asignar ': props<{ payload: any }>(),
    'Asignar Success': props<{ message: string }>(),
    'Asignar Failure': props<{ message?: string, messages?: string[] }>(),

    'Get All Usuarios By EntidadId': props<{ entidadId: string }>(),
    'Get All Usuarios By EntidadId Success': props<{ data: UsuarioAdministradorSucursalListResponse[]; total: number }>(),
    'Get All Usuarios By EntidadId Failure': props<{ error: string }>(),

    'Assign Usuarios List': props<{ user: UsuarioAdministradorSucursalListResponse }>(),
    'Unassign Usuarios List': props<{ userId: string }>(),

    // cambio de modo
    'Change Mode Use': props<{ mode: 'sucursal' | 'negocio' }>(),
    'Reset Mode Use': emptyProps(),
  }
});
