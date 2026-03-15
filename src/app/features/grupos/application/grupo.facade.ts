import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { Grupo, GrupoPaginationRequest } from '../domain/grupo.model';
import { GrupoRepository } from '../domain/grupo.repository';

@Injectable({ providedIn: 'root' })
export class GrupoFacade {
  private grupoRepo = inject(GrupoRepository);

  getAll(request: GrupoPaginationRequest): Observable<PaginationResults<Grupo>> {
    return this.grupoRepo.getAll(request);
  }

  getOne(id: string): Observable<Grupo> {
    return this.grupoRepo.getOne(id);
  }

  create(payload: any): Observable<Grupo> {
    return this.grupoRepo.create(payload);
  }

  update(id: string, payload: any): Observable<Grupo> {
    return this.grupoRepo.update(id, payload);
  }

  delete(id: string): Observable<void> {
    return this.grupoRepo.delete(id);
  }

  getPendientesPorProducto(productoId: string, negocioId: string): Observable<Grupo[]> {
    return this.grupoRepo.getPendientesPorProducto(productoId, negocioId);
  }
}
