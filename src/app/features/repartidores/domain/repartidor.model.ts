import { SortDir } from "../../../core/models";

export interface RepartidorPaginationRequest {
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;
}

export interface UsuarioRepartidor {
    id:         string;
    usuarioId:  string;
    usuario:    Usuario;
    vehiculo:   Vehiculo;
    vehiculoId: string;
    placa:      string;
    activo:     boolean;
}

export interface Usuario {
    id:                  string;
    nombres:             string;
    apellidos:           string;
    dni:                 string;
    celular:             string;
    sexoId:              string;
    isDefaultPassword:   boolean;
    correo:              string;
    isCelularVerificado: boolean;
    isEmailVerificado:   boolean;
    rolId:               string;
    activo:     boolean;
}

export interface Repartidor {
    id:         string;
    vehiculo:   Vehiculo;
    vehiculoId: string;
    placa:      string;
    activo:     boolean;
}

export interface Vehiculo {
    id:          string;
    nombre:      string;
    abreviatura: null;
    descripcion: null;
    dependencia: number;
    nivel:       string;
    valor:       string;
}

export interface RepartidorRequestCreate {
    dni:        string;
    nombre:     string;
    apellido:   string;
    celular:    string;
    sexoId:       string;
    correo:     string;
    password:   string;
    vehiculoId: number;
    placa:      string;
}

export interface RepartidorRequestUpdate {
    id:         string;
    dni:        string;
    nombre:     string;
    apellido:   string;
    celular:    string;
    correo:     string;
    vehiculoId: number;
    placa:      string;
    activo:     boolean;
}
