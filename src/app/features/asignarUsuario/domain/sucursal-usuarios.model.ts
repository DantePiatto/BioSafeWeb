export interface UsuarioAdministradorSucursal {
  id: string;
  nombres:    string;
  apellidos:  string;
  correo:     string;
  esAsignado: boolean;
//   activo: boolean;
}

export interface UsuarioAdministradorSucursalPaginationRequest {
  sucursalId: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: 'asc' | 'desc';
  search?: string;
}

export interface UsuarioAdministradorSucursalListResponse {
    id:              string;
    fechaAsignacion: Date;
    activo:          boolean;
    sucursal:        Sucursal;
    usuario:         Usuario;
}

export interface Sucursal {
    id:        string;
    nombre:    string;
    direccion: string;
    negocio:   Negocio;
}

export interface Negocio {
    id:     string;
    nombre: string;
}

export interface Usuario {
    id:        string;
    nombres:   string;
    apellidos: string;
    correo:    string;
}

