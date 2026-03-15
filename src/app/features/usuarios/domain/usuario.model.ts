import { RolEnum } from "../../../core/enums/rol-enum";
import { SortDir } from "../../../core/models";

export interface AdministradorSucursalPaginationRequest {
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;
}

export interface Usuario {
    id:                  string;
    nombres:             string;
    apellidos:           string;
    dni:                 string;
    celular:             string;
    sexo:                string;
    sexoId:                string;
    isDefaultPassword:   boolean;
    correo:              string;
    isCelularVerificado: boolean;
    isEmailVerificado:   boolean;
    rolId: RolEnum;
}

