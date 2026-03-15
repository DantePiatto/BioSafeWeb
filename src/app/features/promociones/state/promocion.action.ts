import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { Promocion, PromocionCreateDto, PromocionUpdateDto } from '../domain/promocion.model';
import { Parametro } from '@core/models/parametro.model';

export const PromocionesActions = createActionGroup({
  source: 'Promociones',
  events: {
    'Init': props<{ negocioId?: string; filterType?: 'negocio' | 'sucursal' }>(),
    'Refresh': emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Promocion[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Create': props<{ dto: PromocionCreateDto }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string, messages?: string[] }>(),

    'Update': props<{ dto: PromocionUpdateDto }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string, messages?: string[] }>(),

    'Delete': props<{ id: string }>(),
    'Delete Success': props<{ message: string }>(),
    'Delete Failure': props<{ message: string, messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Promocion }>(),

    'Clear Form': emptyProps(),

    'Load Sucursales By Negocio': props<{ negocioId: string }>(),
    'Load Sucursales By Negocio Success': props<{ sucursales: { id: string, nombre: string }[] }>(),

    'Load Sucursales By Promocion': props<{ promocionId: string }>(),
    'Load Sucursales By Promocion Success': props<{ sucursales: { id: string, nombre: string }[] }>(),

    'Load Tipo Descuento': emptyProps(),
    'Load Tipo Descuento Success': props<{ tipos: Parametro[] }>(),

    'Load Tipo Aplicacion': emptyProps(),
    'Load Tipo Aplicacion Success': props<{ tipos: Parametro[] }>(),

    'Load Categorias': emptyProps(),
    'Load Categorias Success': props<{ categorias: { id: string; nombre: string }[] }>(),

    'Load Productos By Sucursal': props<{ sucursalId: string }>(),
    'Load Productos By Sucursal Success': props<{ productos: { id: string; nombre: string }[] }>(),
  }
});
