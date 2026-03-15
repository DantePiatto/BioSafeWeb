import { createAction, props } from '@ngrx/store';
import { Usuario } from '../../../features/usuarios';
import { LoginAuthRequest } from '../../../features/auth';
import { RolEnum } from '../../enums/rol-enum';


export const authLogin = createAction('[Auth] Login', props<{ credentials: LoginAuthRequest }>());
export const authLoginSuccess = createAction(
    '[Auth] Login Success',
    props<{ user: Usuario; token: string; roleId?: RolEnum }>()
);
export const authLoginFailure = createAction('[Auth] Login Failure', props<{ error: string }>());

export const restoreSession = createAction('[Auth] Restore Session', props<{ token: string }>());
export const restoreSuccess = createAction(
    '[Auth] Restore Success',
    props<{ user: Usuario; token: string; roleId?: RolEnum }>()
);
export const restoreFailure = createAction('[Auth] Restore Failure');


export const authLogout = createAction('[Auth] Logout');

