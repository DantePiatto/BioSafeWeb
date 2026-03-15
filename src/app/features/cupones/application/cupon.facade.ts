import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CuponRepository, GenerarCuponesResponse } from '../domain/cupon.repository';
import { Cupon, GenerarCuponesDto } from '../domain/cupon.model';
import { PaginationResults, Response } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class CuponFacade {
  private repository = inject(CuponRepository);

  getCuponesPorCampaniaPagination(campaniaId: string, page = 1, pageSize = 10): Observable<PaginationResults<Cupon>> {
    return this.repository.getCuponesPorCampaniaPagination(campaniaId, page, pageSize);
  }

  createCupon(campaniaId: string, codigo: string, usuarioId?: string, limiteUsos?: number) {
    return this.repository.createCupon(campaniaId, codigo, usuarioId, limiteUsos);
  }

  generarCuponesBatch(dto: GenerarCuponesDto): Observable<Response<GenerarCuponesResponse>> {
    return this.repository.generarCuponesBatch(dto);
  }

  deleteCupon(id: string): Observable<void> {
    return this.repository.deleteCupon(id);
  }
}
