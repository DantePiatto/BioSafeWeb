import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Promocion, PromocionSucursal } from '../domain/promocion.model';
import { GetPromocionesParams, PromocionRepository } from '../domain/promocion.repository';
import { PaginationResults } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class PromocionFacade {
  private promocionRepository = inject(PromocionRepository);

  getPagination(params: GetPromocionesParams): Observable<PaginationResults<Promocion>> {
    return this.promocionRepository.getPagination(params);
  }

  getSucursalesByPromocion(promocionId: string): Observable<PromocionSucursal[]> {
    return this.promocionRepository.getSucursalesByPromocion(promocionId);
  }
}
