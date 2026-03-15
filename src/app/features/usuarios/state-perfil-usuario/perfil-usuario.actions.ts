import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { Usuario } from "..";
import { Parametro } from "../../../core/models/parametro.model";
import { UpdateAdministradorRequest } from "@features/administradores/domain/administrador.request";

export const PerfilUsuarioActions = createActionGroup({
  source: 'Perfil Usuario',
  events: {
    'Init': emptyProps(),

    'Load User From Auth': emptyProps(),
    'Load User Success'  : props<{ user: Usuario }>(),
    'Load User Failure'  : props<{ error: string }>(),

    'Update Perfil': props<{ payload: UpdateAdministradorRequest }>(),
    'Update Perfil Success': props<{ message: string }>(),
    'Update Perfil Failure': props<{ message?: string }>(),

    'Get TipoSexo': emptyProps(),
    'Get TipoSexo Success': props<{ parametrosList: Parametro[] }>(),
  }
});
