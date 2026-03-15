import { Injectable, inject } from '@angular/core';
import { SucursalUsuariosRepository } from '../domain/sucursal-usuarios.repository';
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse, UsuarioAdministradorSucursalPaginationRequest } from '../domain/sucursal-usuarios.model';
import { AsignarUsuarioAdministradorSucursalRequest } from '../domain/sucursal-usuarios.request';
import { PaginationResults, Response } from '../../../core/models';
import { Observable } from 'rxjs';
import { IUsuariosAdminFacade } from './usuarios-admin-facade.interface';

@Injectable({ providedIn: 'root' })
export class SucursalUsuariosFacade
  implements
  IUsuariosAdminFacade<
    UsuarioAdministradorSucursal,
    UsuarioAdministradorSucursalPaginationRequest,
    AsignarUsuarioAdministradorSucursalRequest,
    UsuarioAdministradorSucursalListResponse
  > {
  private repo = inject(SucursalUsuariosRepository);

  getPagination(req: any): Observable<PaginationResults<UsuarioAdministradorSucursal>> {
    const fixedReq: UsuarioAdministradorSucursalPaginationRequest = {
      sucursalId: req.entidadId ?? req.sucursalId ?? '',
      page: req.page ?? 1,
      pageSize: req.pageSize ?? 10,
      sort: req.sort ?? '',
      dir: req.dir ?? 'asc',
      search: req.search ?? ''
    };

    return this.repo.getPagination(fixedReq);
  }

  asignarUsuariosSucursal(payload: any): Observable<Response<string>> {
    const fixedPayload: AsignarUsuarioAdministradorSucursalRequest = {
      sucursalId: payload.entidadId ?? payload.sucursalId ?? '',
      usuariosAdministradores: payload.usuariosAdministradores ?? []
    };

    return this.repo.asignarUsuariosSucursal(fixedPayload);
  }

  getAllUsuariosSucursalBySucursalId(sucursalId: string): Observable<UsuarioAdministradorSucursalListResponse[]> {
    return this.repo.getAllUsuariosSucursalBySucursalId(sucursalId);
  }
}
