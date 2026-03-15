import { createReducer, on } from '@ngrx/store';
import { TableHeader } from '../../../core/models';
import { AdminRepartidorItem, AdminRetiroDetail, AdminRetiroListItem } from '../domain/retiro.model';
import { RetirosActions } from './retiros.action';

export interface RetirosQuery {
  page: number;
  pageSize: number;
  estado?: string | null;
  repartidorId?: string | null;
  desde?: string | null;
  hasta?: string | null;
}

export interface RetirosState {
  rows: AdminRetiroListItem[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: RetirosQuery;
  headers: TableHeader[];

  // estado para los repartidores
  repartidores: AdminRepartidorItem[];
  repartidoresLoading: boolean;

  detalle: AdminRetiroDetail | null;
  detalleLoading: boolean;
  detalleError?: string | null;

  aprobarLoading: boolean;
  rechazarLoading: boolean;

}

export const initialQueryState: RetirosQuery = {
  page: 1,
  pageSize: 10,
  estado: null,
  repartidorId: null,
  desde: null,
  hasta: null,
};

const initialState: RetirosState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { ...initialQueryState },
  headers: [
    { label: 'Repartidor', key: 'repartidor', sortable: false, align: 'left', width: 'w-56' },
    { label: 'Estado', key: 'estado', sortable: false, align: 'left', width: 'w-28' },
    { label: 'Monto solicitado', key: 'montoSolicitado', sortable: false, align: 'right', width: 'w-36' },
    { label: 'Monto neto', key: 'montoNeto', sortable: false, align: 'right', width: 'w-32' },
    { label: 'Saldo en proceso', key: 'saldoEnProcesoCents', sortable: false, align: 'right', width: 'w-40' },
    { label: 'Saldo total', key: 'saldoTotalCents', sortable: false, align: 'right', width: 'w-32' },
    { label: 'Cuenta destino', key: 'cuentaDestino', sortable: false, align: 'left', width: 'w-48' },
    { label: 'Fecha solicitud', key: 'fechaSolicitud', sortable: false, align: 'left', width: 'w-40' },
    { label: 'Acciones', sortable: false, align: 'right', width: 'w-24' },
  ],

  repartidores: [],
  repartidoresLoading: false,

  detalle: null,
  detalleLoading: false,
  detalleError: null,

  aprobarLoading: false,
  rechazarLoading: false,

};

export const retirosFeatureKey = 'retiros';

export const retirosReducer = createReducer(
  initialState,
  on(RetirosActions.init, (state) => ({
    ...state,
    query: { ...state.query, page: 1 },
  })),
  on(RetirosActions.changePage, (state, { page }) => ({
    ...state,
    query: { ...state.query, page },
  })),
  on(RetirosActions.changePageSize, (state, { pageSize }) => ({
    ...state,
    query: { ...state.query, pageSize, page: 1 },
  })),
  on(RetirosActions.setFilters, (state, { estado, repartidorId, desde, hasta }) => ({
    ...state,
    query: {
      ...state.query,
      estado: estado ?? null,
      repartidorId: repartidorId?.trim() || null,
      desde: desde || null,
      hasta: hasta || null,
      page: 1,
    },
  })),
  on(RetirosActions.resetFilters, (state) => ({
    ...state,
    query: { ...initialQueryState },
  })),
  on(RetirosActions.loadRequested, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(RetirosActions.loadSucceeded, (state, { data, total }) => ({
    ...state,
    rows: data,
    total,
    loading: false,
  })),
  on(RetirosActions.loadFailed, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(RetirosActions.loadRepartidoresRequested, (state) => ({
    ...state,
    repartidoresLoading: true
  })),

  on(RetirosActions.loadRepartidoresSucceeded, (state, { repartidores }) => ({
    ...state,
    repartidores,
    repartidoresLoading: false
  })),

  on(RetirosActions.loadRepartidoresFailed, (state) => ({
    ...state,
    repartidores: [],
    repartidoresLoading: false
  })),

  // Carga detalle
  on(RetirosActions.loadDetalleRequested, (state) => ({
    ...state,
    detalleLoading: true,
    detalleError: null,
    detalle: null,
  })),

  on(RetirosActions.loadDetalleSucceeded, (state, { detalle }) => ({
    ...state,
    detalle,
    detalleLoading: false,
  })),

  on(RetirosActions.loadDetalleFailed, (state, { error }) => ({
    ...state,
    detalleLoading: false,
    detalleError: error,
  })),

  // Aprobar retiro
  on(RetirosActions.aprobarRequested, (state) => ({
    ...state,
    aprobarLoading: true,
  })),

  on(RetirosActions.aprobarSucceeded, (state) => ({
    ...state,
    aprobarLoading: false,
  })),

  on(RetirosActions.aprobarFailed, (state) => ({
    ...state,
    aprobarLoading: false,
  })),

  // Rechazar retiro
  on(RetirosActions.rechazarRequested, (state) => ({
    ...state,
    rechazarLoading: true,
  })),

  on(RetirosActions.rechazarSucceeded, (state) => ({
    ...state,
    rechazarLoading: false,
  })),

  on(RetirosActions.rechazarFailed, (state) => ({
    ...state,
    rechazarLoading: false,
  })),


);
