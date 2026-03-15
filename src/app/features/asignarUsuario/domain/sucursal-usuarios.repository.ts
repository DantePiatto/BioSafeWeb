import { Observable } from "rxjs";
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse, UsuarioAdministradorSucursalPaginationRequest } from "./sucursal-usuarios.model";
import { PaginationResults, Response } from "../../../core/models";
import { AsignarUsuarioAdministradorSucursalRequest } from "./sucursal-usuarios.request";

export abstract class SucursalUsuariosRepository {
  abstract getPagination(req: UsuarioAdministradorSucursalPaginationRequest): Observable<PaginationResults<UsuarioAdministradorSucursal>>;

  abstract asignarUsuariosSucursal(payload: AsignarUsuarioAdministradorSucursalRequest): Observable<Response<string>>;

  abstract getAllUsuariosSucursalBySucursalId(sucursalId: string ): Observable<UsuarioAdministradorSucursalListResponse[]>;
}
