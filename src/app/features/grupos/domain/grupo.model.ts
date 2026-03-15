import { SortDir } from '../../../core/models';

export interface Modificador {
  id?: string;
  nombre: string;
  precioExtra: number;
  cantidadMaxima: number;
  activo: boolean;
}

export interface Grupo {
  id?: string;
  nombre: string;
  tipoSeleccionId: number;
  minSel: number;
  maxSel: number;
  requerido: boolean;
  activo: boolean;
  negocioId: string;
  modificadores?: Modificador[];
}

export interface GrupoPaginationRequest {
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
  negocioId?: string;
  includeInactive?: boolean;
}
