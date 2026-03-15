import { Usuario } from "../../usuarios";

export interface LoginAuthRequest {
  correo: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}


export interface RegisterAuthRequest {
  nombre: string;
  apellido: string;
  correo: string;
  clave: string;
  tipoUsuarioId: number,
  provider: string | null
}