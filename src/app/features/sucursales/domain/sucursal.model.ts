export interface Sucursal {
  id: string;
  restauranteId: string;
  nombre: string;
  direccion: string;
  telefono?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  activo: boolean;
}

export interface SucursalPaginationRequest {
  restauranteId: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: 'asc' | 'desc';
  search?: string;
}

export interface SucursalAdministradorPaginationRequest {
  page: number;
  pageSize: number;
  search?: string;
  negocioId?: string;
}

export interface SucursalAdministradorResumen {
  id: string;
  nombre: string;
  negocioId: string;
  negocioNombre: string;
}
