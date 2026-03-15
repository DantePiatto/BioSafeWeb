import { createReducer, on } from "@ngrx/store";
import { UsuarioRepartidor } from "../domain/repartidor.model";
import { TableStateRepartidor } from "../../../core/models";
import { RepartidoresActions } from "./repartidores.action";

export type RepartidoresState = TableStateRepartidor<UsuarioRepartidor>;

const initialState: RepartidoresState = {
    rows: [],
    total: 0,
    loading: false,
    error: null,
    query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '', },
    headers: [
        { label: 'Nombre Completo', key: 'UsuarioId', sortable: true, align: 'left' },
        { label: 'Celular', key: 'Celular', sortable: false, align: 'left', width: 'w-32' },
        { label: 'Placa', key: 'Placa', sortable: false, align: 'left', width: 'w-32' },
        { label: 'Vehiculo', key: 'VehiculoId', sortable: true, align: 'left', width: 'w-32' },
        { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-32' },
        { label: 'Acciones', key: 'activo', sortable: false, align: 'left', width: 'w-32' },
    ],
    isSaving: false,
    form: null,
    isLoadingForm: false,
    tipoVehiculos: {
        isLoading: true,
        items: []
    },
    tipoSexo: {
        isLoading: true,
        items: []
    }
};

export const repartidoresFeatureKey = 'repartidores';

export const repartidorReducer = createReducer(
    initialState,

    on(RepartidoresActions.changePage, (s, { page }) => ({ ...s, query: { ...s.query, page } })),
    on(RepartidoresActions.changePageSize, (s, { pageSize }) => ({
        ...s,
        query: { ...s.query, pageSize, page: 1 }      // resetea a página 1
    })),
    on(RepartidoresActions.changeSort, (s, { sort, dir }) => ({
        ...s,
        query: { ...s.query, sort, dir, page: 1 }
    })),
    on(RepartidoresActions.changeSearch, (s, { search }) => ({
        ...s,
        query: { ...s.query, search, page: 1 }
    })),

    on(RepartidoresActions.loadRequested, (s) => ({ ...s, loading: true, error: null })),
    on(RepartidoresActions.loadSucceeded, (s, { data, total }) => ({ ...s, rows: data, total, loading: false })),
    on(RepartidoresActions.loadFailed, (s, { error }) => ({ ...s, loading: false, error })),
    on(RepartidoresActions.create, (s,) => ({
        ...s,
        isSaving: true
    })),
    on(RepartidoresActions.createSuccess, (s,) => ({
        ...s,
        isSaving: false
    })),
    on(RepartidoresActions.createFailure, (s,) => ({
        ...s,
        isSaving: false
    })),
    on(RepartidoresActions.update, (s,) => ({
        ...s,
        isSaving: true
    })),
    on(RepartidoresActions.updateSuccess, (s,) => ({
        ...s,
        isSaving: false
    })),
    on(RepartidoresActions.updateFailure, (s,) => ({
        ...s,
        isSaving: false
    })),
    on(RepartidoresActions.getOne, (s,) => ({
        ...s,
        isLoadingForm: true,
        form: null
    })),
    on(RepartidoresActions.getOneSuccess, (s, { entity }) => ({
        ...s,
        isLoadingForm: false,
        form: entity
    })),
    on(RepartidoresActions.clearForm, (s,) => ({
        ...s,
        isLoadingForm: false,
        form: null
    })),
    on(RepartidoresActions.getTipoVehiculos, (s,) => ({
        ...s,
        tipoVehiculos: {
            isLoading: true,
            items: []
        }
    })),
    on(RepartidoresActions.getTipoVehiculosSuccess, (s, { parametrosList }) => ({
        ...s,
        tipoVehiculos: {
            isLoading: false,
            items: parametrosList
        }
    })),
    on(RepartidoresActions.getTipoSexo, (s,) => ({
        ...s,
        tipoSexo: {
            isLoading: true,
            items: []
        }
    })),
    on(RepartidoresActions.getTipoSexoSuccess, (s, { parametrosList }) => ({
        ...s,
        tipoSexo: {
            isLoading: false,
            items: parametrosList
        }
    }))

);
