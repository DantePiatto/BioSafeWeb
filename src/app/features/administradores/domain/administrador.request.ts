export interface RegisterAdministradorRequest {
  correo: string;
  password: string;
  nombres: string;
  apellidos: string;
  dni?: string | null;
  celular?: string | null;
  sexoId: number;
  rolId: number;
}

export interface UpdateAdministradorRequest {
  administradorId: string;
  correo: string;
  nombres: string;
  apellidos: string;
  dni?: string | null;
  celular?: string | null;
  sexoId: number;
  rolId: number;
}

export interface ResetAdministradorPasswordRequest {
  administradorId: string;
  password: string;
}

export interface ChangeAdministradorPasswordRequest {
  administradorId: string;
  password: string;
}
