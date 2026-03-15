import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { SucursalRepository } from '../domain/sucursal.repository';
import { Sucursal, SucursalAdministradorPaginationRequest, SucursalAdministradorResumen, SucursalPaginationRequest } from '../domain/sucursal.model';
import { RegisterSucursalRequest, UpdateSucursalRequest } from '../domain/sucursal.request';

@Injectable({ providedIn: 'root' })
export class SucursalFacade {
  private repo = inject(SucursalRepository);

  getPagination(req: SucursalPaginationRequest): Observable<PaginationResults<Sucursal>> {
    return this.repo.getPagination(req);
  }

  getPaginationByAdministrador(req: SucursalAdministradorPaginationRequest): Observable<PaginationResults<SucursalAdministradorResumen>> {
    return this.repo.getPaginationByAdministrador(req);
  }

  getAllByRestaurante(restauranteId: string): Observable<Sucursal[]> {
    return this.repo.getAllByRestaurante(restauranteId);
  }

  getByNegocio(negocioId: string): Observable<Sucursal[]> {
    return this.repo.getByNegocio(negocioId);
  }

  create(payload: RegisterSucursalRequest): Observable<Response<string>> { return this.repo.create(payload); }
  update(payload: UpdateSucursalRequest): Observable<Response<string>> { return this.repo.update(payload); }
  getById(id: string): Observable<Sucursal> { return this.repo.getById(id); }
}
