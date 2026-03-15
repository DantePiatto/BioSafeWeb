export interface UsuarioAdministradorNegocio {
  id: string;
  nombres: string;
  apellidos: string;
  correo: string;
  esAsignado: boolean;
}

export interface UsuarioAdministradorNegocioListResponse {
  id: string;
  fechaAsignacion: string;
  activo: boolean;
  negocio: NegocioResumen;
  usuario: UsuarioResumen;
}

export interface NegocioResumen {
  id: string;
  nombre: string;
}

export interface UsuarioResumen {
  id: string;
  nombres: string;
  apellidos: string;
  correo: string;
}
