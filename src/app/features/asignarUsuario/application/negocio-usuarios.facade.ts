import { Injectable, inject } from '@angular/core';
import { NegocioUsuariosRepository } from '../domain/negocio-usuarios.repository';
import { UsuarioAdministradorNegocio, UsuarioAdministradorNegocioListResponse } from '../domain/negocio-usuarios.model';
import { AsignarUsuarioNegocioRequest, UsuarioNegocioPaginationRequest } from '../domain/negocio-usuarios.request';
import { PaginationResults, Response } from '../../../core/models';
import { Observable } from 'rxjs';
import { IUsuariosAdminFacade } from './usuarios-admin-facade.interface';

@Injectable({ providedIn: 'root' })
export class NegocioUsuariosFacade
  implements
  IUsuariosAdminFacade<
    UsuarioAdministradorNegocio,
    UsuarioNegocioPaginationRequest,
    AsignarUsuarioNegocioRequest,
    UsuarioAdministradorNegocioListResponse
  > {
  private repo = inject(NegocioUsuariosRepository);

  getPagination(req: any): Observable<PaginationResults<UsuarioAdministradorNegocio>> {
    const fixedReq: UsuarioNegocioPaginationRequest = {
      negocioId: req.entidadId ?? req.negocioId ?? req.sucursalId ?? '',
      page: req.page ?? 1,
      pageSize: req.pageSize ?? 10,
      sort: req.sort ?? '',
      dir: req.dir ?? 'asc',
      search: req.search ?? ''
    };

    return this.repo.getPagination(fixedReq);
  }

  asignarUsuariosSucursal(payload: any): Observable<Response<string>> {
    const fixedPayload: AsignarUsuarioNegocioRequest = {
      negocioId: payload.entidadId ?? payload.negocioId ?? payload.sucursalId ?? '',
      usuariosAdministradores: payload.usuariosAdministradores ?? [],
    };

    return this.repo.asignarUsuariosNegocio(fixedPayload);
  }

  getAllUsuariosSucursalBySucursalId(negocioId: string): Observable<UsuarioAdministradorNegocioListResponse[]> {
    return this.repo.getAllUsuariosNegocio(negocioId);
  }
}
