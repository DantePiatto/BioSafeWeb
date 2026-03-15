import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Administrador } from '../../../features/administradores/domain/administrador.model';
import { SortDir } from '@core/models';
import { ChangeAdministradorPasswordRequest, RegisterAdministradorRequest, ResetAdministradorPasswordRequest, UpdateAdministradorRequest } from '../../../features/administradores/domain/administrador.request';
import { Parametro } from '@core/models/parametro.model';

export const AdministradoresActions = createActionGroup({
  source: 'Administradores',
  events: {
    'Init': props<{ page?: number; pageSize?: number; sort?: string; dir?: SortDir; search?: string }>(),
    'Refresh': emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Administrador[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Register': props<{ payload: RegisterAdministradorRequest }>(),
    'Register Success': props<{ message: string }>(),
    'Register Failure': props<{ message?: string; messages?: string[] }>(),

    'Update': props<{ payload: UpdateAdministradorRequest }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message?: string; messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Administrador }>(),
    'Get One Failure': props<{ error?: string }>(),
    'Clear Form': emptyProps(),

    'Reset Password': props<{ payload: ResetAdministradorPasswordRequest }>(),
    'Reset Password Success': props<{ message: string }>(),
    'Reset Password Failure': props<{ message?: string; messages?: string[] }>(),

    'Activate': props<{ id: string }>(),
    'Activate Success': props<{ message: string }>(),
    'Activate Failure': props<{ message?: string }>(),

    'Deactivate': props<{ id: string }>(),
    'Deactivate Success': props<{ message: string }>(),
    'Deactivate Failure': props<{ message?: string }>(),

    'Get TipoSexo': emptyProps(),
    'Get TipoSexo Success': props<{ parametrosList: Parametro[] }>(),

    'Change Password': props<{ payload: ChangeAdministradorPasswordRequest }>(),
    'Change Password Success': props<{ message: string }>(),
    'Change Password Failure': props<{ message?: string; messages?: string[] }>(),
  },
});
