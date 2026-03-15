import { createReducer, on } from '@ngrx/store';
import { TableStateCliente } from '../../../core/models';
import { Cliente } from '../domain/cliente.model';
import { ClientesActions } from './clientes.action';

export type ClientesState = TableStateCliente<Cliente>;

const initialState: ClientesState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '' },
  headers: [
    { label: 'Nombre', key: 'nombres', sortable: true, align: 'left' },
    { label: 'DNI', key: 'dni', sortable: true, align: 'left', width: 'w-32' },
    { label: 'Celular', key: 'celular', sortable: true, align: 'left', width: 'w-32' },
    { label: 'Correo', key: 'correo', sortable: true, align: 'left', width: 'w-48' },
    { label: 'Total pedidos', key: 'totalPedidos', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Pedidos Cancelados', key: 'pedidosCancelados', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Pedidos Completados', key: 'pedidosCompletados', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Pedidos En proceso', key: 'pedidosEnProceso', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Monto total', key: 'montoTotalPedidos', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Último pedido', key: 'ultimoPedido', sortable: true, align: 'left', width: 'w-40' },
    { label: 'Perfil', align: 'center', sortable: false, width: 'w-28' },
  ],
};

export const clientesFeatureKey = 'clientes';

export const clienteReducer = createReducer(
  initialState,
  on(ClientesActions.init, state => ({
    ...state,
    query: { ...state.query, page: 1 },
  })),
  on(ClientesActions.changePage, (state, { page }) => ({
    ...state,
    query: { ...state.query, page },
  })),
  on(ClientesActions.changePageSize, (state, { pageSize }) => ({
    ...state,
    query: { ...state.query, pageSize, page: 1 },
  })),
  on(ClientesActions.changeSort, (state, { sort, dir }) => ({
    ...state,
    query: { ...state.query, sort, dir, page: 1 },
  })),
  on(ClientesActions.changeSearch, (state, { search }) => ({
    ...state,
    query: { ...state.query, search, page: 1 },
  })),
  on(ClientesActions.loadRequested, state => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ClientesActions.loadSucceeded, (state, { data, total }) => ({
    ...state,
    rows: data,
    total,
    loading: false,
  })),
  on(ClientesActions.loadFailed, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
