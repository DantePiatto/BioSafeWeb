import { createReducer, on } from '@ngrx/store';
import { CuponesActions } from './cupon.action';
import { SortDir, TableHeader } from '../../../core/models';
import { CampaniaCupon } from '../domain/campania-cupon.model';
import { Cupon } from '../domain/cupon.model';
import { Parametro } from '../../../core/models/parametro.model';

export interface CuponQuery {
  negocioId?: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
}

export interface CuponesState {
  rows: CampaniaCupon[];
  total: number;
  loading: boolean;
  listError: string | null;
  query: CuponQuery;
  headers: TableHeader[];
  isSaving: boolean;
  form: CampaniaCupon | null;
  isLoadingForm: boolean;
  formError: string | null;
  isGeneratingCoupons: boolean;
  cuponesPorCampania: Cupon[];
  totalCuponesCampania: number;
  loadingCuponesCampania: boolean;
  cuponesError: string | null;
  isDeletingCupon: boolean;
  campaniaIdActual: string | null;
  pageCampania: number;
  pageSizeCampania: number;
  tiposDescuento: {
    isLoading: boolean;
    items: Parametro[];
  };
}

const initialState: CuponesState = {
  rows: [],
  total: 0,
  loading: false,
  listError: null,
  query: {
    negocioId: undefined,
    page: 1,
    pageSize: 10,
    sort: 'nombre',
    dir: 'asc',
    search: '',
  },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    {
      label: 'Limite Total de Usos',
      key: 'limiteTotalUsos',
      sortable: true,
      align: 'right',
      width: 'w-32',
    },
    {
      label: 'Vigencia',
      key: 'fechaInicio',
      sortable: true,
      align: 'left',
      width: 'w-48',
    },
    {
      label: 'Canal',
      key: 'canal',
      sortable: true,
      align: 'left',
      width: 'w-28',
    },
    {
      label: 'Estado',
      key: 'activo',
      sortable: true,
      align: 'left',
      width: 'w-28',
    },
    {
      label: 'Acciones',
      key: '',
      sortable: false,
      align: 'left',
      width: 'w-40',
    },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
  formError: null,
  isGeneratingCoupons: false,
  cuponesPorCampania: [],
  totalCuponesCampania: 0,
  loadingCuponesCampania: false,
  cuponesError: null,
  isDeletingCupon: false,
  campaniaIdActual: null,
  pageCampania: 1,
  pageSizeCampania: 10,
  tiposDescuento: {
    isLoading: true,
    items: [],
  },
};

export const cuponesFeatureKey = 'cupones';

export const cuponesReducer = createReducer(
  initialState,
  on(CuponesActions.init, (s, { negocioId }) => ({
    ...s,
    query: { ...s.query, negocioId, page: 1 },
  })),
  on(CuponesActions.changePage, (s, { page }) => ({
    ...s,
    query: { ...s.query, page },
  })),
  on(CuponesActions.changePageSize, (s, { pageSize }) => ({
    ...s,
    query: { ...s.query, pageSize, page: 1 },
  })),
  on(CuponesActions.changeSort, (s, { sort, dir }) => ({
    ...s,
    query: { ...s.query, sort, dir, page: 1 },
  })),
  on(CuponesActions.changeSearch, (s, { search }) => ({
    ...s,
    query: { ...s.query, search, page: 1 },
  })),

  on(CuponesActions.loadRequested, (s) => ({
    ...s,
    loading: true,
    listError: null,
  })),
  on(CuponesActions.loadSucceeded, (s, { data, total }) => ({
    ...s,
    rows: data,
    total: total ?? 0,
    loading: false,
  })),
  on(CuponesActions.loadFailed, (s, { error }) => ({
    ...s,
    loading: false,
    listError: error,
  })),

  on(CuponesActions.create, (s) => ({
    ...s,
    isSaving: true,
  })),
  on(CuponesActions.createSuccess, (s) => ({
    ...s,
    isSaving: false,
    form: null,
  })),
  on(CuponesActions.createFailure, (s) => ({
    ...s,
    isSaving: false,
  })),

  on(CuponesActions.update, (s) => ({
    ...s,
    isSaving: true,
  })),
  on(CuponesActions.updateSuccess, (s) => ({
    ...s,
    isSaving: false,
    form: null,
  })),
  on(CuponesActions.updateFailure, (s) => ({
    ...s,
    isSaving: false,
  })),

  on(CuponesActions.getOne, (s) => ({
    ...s,
    isLoadingForm: true,
    form: null,
    formError: null,
  })),
  on(CuponesActions.getOneSuccess, (s, { entity }) => ({
    ...s,
    isLoadingForm: false,
    form: entity,
  })),

  on(CuponesActions.clearForm, (s) => ({
    ...s,
    isLoadingForm: false,
    form: null,
    formError: null,
  })),

  on(CuponesActions.generarCupones, (s) => ({
    ...s,
    isGeneratingCoupons: true,
  })),
  on(CuponesActions.generarCuponesSuccess, (s) => ({
    ...s,
    isGeneratingCoupons: false,
  })),
  on(CuponesActions.generarCuponesFailure, (s) => ({
    ...s,
    isGeneratingCoupons: false,
  })),

  on(
    CuponesActions.loadCuponesPorCampania,
    (s, { campaniaId, page, pageSize }) => ({
      ...s,
      loadingCuponesCampania: true,
      campaniaIdActual: campaniaId,
      pageCampania: page,
      pageSizeCampania: pageSize,
    })
  ),
  on(CuponesActions.loadCuponesPorCampaniaSuccess, (s, { cupones, total }) => ({
    ...s,
    cuponesPorCampania: cupones,
    totalCuponesCampania: total,
    loadingCuponesCampania: false,
  })),
  on(CuponesActions.loadCuponesPorCampaniaFailure, (s, { error }) => ({
    ...s,
    loadingCuponesCampania: false,
    cuponesError: error,
  })),

  on(CuponesActions.deleteCuponIndividual, (s) => ({
    ...s,
    isDeletingCupon: true,
    cuponesError: null,
  })),
  on(CuponesActions.deleteCuponIndividualSuccess, (s) => ({
    ...s,
    isDeletingCupon: false,
  })),
  on(CuponesActions.deleteCuponIndividualFailure, (s, { message }) => ({
    ...s,
    loading: false,
    error: message,
  })),
  on(CuponesActions.getTiposDescuento, (s) => ({
    ...s,
    tiposDescuento: {
      isLoading: true,
      items: [],
    },
  })),
  on(CuponesActions.getTiposDescuentoSuccess, (s, { parametrosList }) => ({
    ...s,
    tiposDescuento: {
      isLoading: false,
      items: parametrosList,
    },
  })),
);
