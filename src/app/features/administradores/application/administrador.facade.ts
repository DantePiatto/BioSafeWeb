import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AdministradorRepository } from '../domain/administrador.repository';
import { Administrador } from '../domain/administrador.model';
import { PaginationResults, Response, SortDir } from '../../../core/models';
import { ChangeAdministradorPasswordRequest, RegisterAdministradorRequest, ResetAdministradorPasswordRequest, UpdateAdministradorRequest } from '../domain/administrador.request';

@Injectable({ providedIn: 'root' })
export class AdministradorFacade {
  private repo = inject(AdministradorRepository);

  getPagination(page: number, pageSize: number, sort?: string, dir: SortDir = 'asc', search?: string): Observable<PaginationResults<Administrador>> {
    return this.repo.getPagination(page, pageSize, sort, dir, search);
  }

  register(payload: RegisterAdministradorRequest): Observable<Response<string>> {
    return this.repo.register(payload);
  }

  update(payload: UpdateAdministradorRequest): Observable<Response<string>> {
    return this.repo.update(payload);
  }

  getById(id: string): Observable<Administrador> {
    return this.repo.getById(id);
  }

  resetPassword(payload: ResetAdministradorPasswordRequest): Observable<Response<string>> {
    return this.repo.resetPassword(payload);
  }

  activate(id: string): Observable<Response<string>> {
    return this.repo.activate(id);
  }

  deactivate(id: string): Observable<Response<string>> {
    return this.repo.deactivate(id);
  }

  changePassword(payload: ChangeAdministradorPasswordRequest): Observable<Response<string>> {
    return this.repo.changePassword(payload);
  }
}
