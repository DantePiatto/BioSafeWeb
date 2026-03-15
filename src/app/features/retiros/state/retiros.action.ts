import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminRepartidorItem, AdminRetiroDetail, AdminRetiroListItem } from '../domain/retiro.model';

export const RetirosActions = createActionGroup({
  source: 'Retiros',
  events: {
    Init: emptyProps(),
    Refresh: emptyProps(),
    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Set Filters': props<{
      estado?: string | null;
      repartidorId?: string | null;
      desde?: string | null;
      hasta?: string | null;
    }>(),
    'Reset Filters': emptyProps(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: AdminRetiroListItem[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Load Repartidores Requested': emptyProps(),
    'Load Repartidores Succeeded': props<{ repartidores: AdminRepartidorItem[] }>(),
    'Load Repartidores Failed': props<{ error: string }>(),

    // === DETALLE ===
    'Load Detalle Requested': props<{ id: string }>(),
    'Load Detalle Succeeded': props<{ detalle: AdminRetiroDetail }>(),
    'Load Detalle Failed': props<{ error: string }>(),

    // === APROBAR ===
    'Aprobar Requested': props<{ id: string; notaAdmin?: string | null }>(),
    'Aprobar Succeeded': emptyProps(),
    'Aprobar Failed': props<{ error: string }>(),

    // === RECHAZAR ===
    'Rechazar Requested': props<{ id: string; motivo: string }>(),
    'Rechazar Succeeded': emptyProps(),
    'Rechazar Failed': props<{ error: string }>(),

  },
});
