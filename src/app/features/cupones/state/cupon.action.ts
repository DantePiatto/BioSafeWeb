import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { CampaniaCupon, CampaniaCuponCreateDto, CampaniaCuponUpdateDto } from '../domain/campania-cupon.model';
import { Cupon, GenerarCuponesDto } from '../domain/cupon.model';
import { Parametro } from '../../../core/models/parametro.model';

export const CuponesActions = createActionGroup({
  source: 'Cupones',
  events: {
    Init: props<{ negocioId?: string }>(),
    Refresh: emptyProps(),

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: CampaniaCupon[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    Create: props<{ dto: CampaniaCuponCreateDto }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string; messages?: string[] }>(),

    Update: props<{ dto: CampaniaCuponUpdateDto }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string; messages?: string[] }>(),

    Delete: props<{ id: string }>(),
    'Delete Success': props<{ message: string }>(),
    'Delete Failure': props<{ message: string; messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: CampaniaCupon }>(),

    'Generar Cupones': props<{ dto: GenerarCuponesDto }>(),
    'Generar Cupones Success': props<{ message: string; generados: number }>(),
    'Generar Cupones Failure': props<{ message: string }>(),

    'Load Cupones Por Campania': props<{
      campaniaId: string;
      page: number;
      pageSize: number;
    }>(),
    'Load Cupones Por Campania Success': props<{
      cupones: Cupon[];
      total: number;
    }>(),
    'Load Cupones Por Campania Failure': props<{ error: string }>(),

    'Delete Cupon Individual': props<{ cuponId: string }>(),
    'Delete Cupon Individual Success': props<{
      message: string;
      campaniaId: string;
    }>(),
    'Delete Cupon Individual Failure': props<{ message: string }>(),

    'Clear Form': emptyProps(),
    'Get TiposDescuento': emptyProps(),
    'Get TiposDescuento Success': props<{ parametrosList: Parametro[] }>(),
  },
});
