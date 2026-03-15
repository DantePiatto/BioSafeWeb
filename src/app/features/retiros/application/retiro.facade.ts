import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { AdminRetiroListItem, AdminRepartidorItem, AdminRetiroDetail, RetirosQueryRequest } from '../domain/retiro.model';
import { RetirosRepository } from '../domain/retiro.repository';

@Injectable({
  providedIn: 'root',
})
export class RetiroFacade {
  private repository = inject(RetirosRepository);

  getAdminRetiros(query: RetirosQueryRequest): Observable<PaginationResults<AdminRetiroListItem>> {
    return this.repository.getAdminRetiros(query);
  }

  getRepartidores(): Observable<AdminRepartidorItem[]> {
    return this.repository.getRepartidores();
  }

  getRetiroDetalle(id: string): Observable<AdminRetiroDetail> {
    return this.repository.getRetiroDetalle(id);
  }

  aprobarRetiro(id: string, notaAdmin?: string | null): Observable<void> {
    return this.repository.aprobarRetiro(id, notaAdmin);
  }

  rechazarRetiro(id: string, motivo: string): Observable<void> {
    return this.repository.rechazarRetiro(id, motivo);
  }
}
