import { createActionGroup, emptyProps, props } from "@ngrx/store";
import { SortDir } from "../../../core/models";
import { UsuarioRepartidor, RepartidorRequestCreate, RepartidorRequestUpdate } from "../domain/repartidor.model";
import { Parametro } from "../../../core/models/parametro.model";

export const RepartidoresActions = createActionGroup(
    {
        source: 'Repartidores',
        events: {
            'Init': emptyProps(),                          // primera carga
            'Refresh': emptyProps(),

            'Change Page': props<{ page: number }>(),
            'Change Page Size': props<{ pageSize: number }>(),
            'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
            'Change Search': props<{ search: string }>(),

            'Load Requested': emptyProps(),
            'Load Succeeded': props<{ data: UsuarioRepartidor[]; total: number }>(),
            'Load Failed': props<{ error: string }>(),

            'Create ': props<{ payload: RepartidorRequestCreate }>(),
            'Create Success': props<{ message: string }>(),
            'Create Failure': props<{ message?: string, messages?: string[] }>(),

            'Update': props<{ payload: RepartidorRequestUpdate }>(),
            'Update Success': props<{ message: string }>(),
            'Update Failure': props<{ message: string, messages?: string[] }>(),

            'Delete': props<{ id: string }>(),
            'Delete Success': props<{ message: string }>(),
            'Delete Failure': props<{ message: string, messages?: string[] }>(),

            'Get One': props<{ id: string }>(),
            'Get One Success': props<{ entity: UsuarioRepartidor }>(),

            'Clear Form': emptyProps(),

            'Get TipoVehiculos': emptyProps(),
            'Get TipoVehiculos Success': props<{ parametrosList: Parametro[] }>(),

            'Get TipoSexo': emptyProps(),
            'Get TipoSexo Success': props<{ parametrosList: Parametro[] }>(),
        }
    }
);