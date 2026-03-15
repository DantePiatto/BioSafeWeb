import { Observable } from 'rxjs';
import { Cupon, GenerarCuponesDto } from './cupon.model';
import { PaginationResults, Response } from '../../../core/models';

export interface GenerarCuponesResponse {
  message: string;
  cantidadGenerada: number;
  cupones?: Cupon[];
}

export abstract class CuponRepository {
  abstract getCuponesPorCampaniaPagination(
    campaniaId: string,
    page: number,
    pageSize: number
  ): Observable<PaginationResults<Cupon>>;

  abstract createCupon(
    campaniaId: string,
    codigo: string,
    usuarioId?: string,
    limiteUsos?: number
  ): Observable<Cupon>;

  abstract generarCuponesBatch(
    dto: GenerarCuponesDto
  ): Observable<Response<GenerarCuponesResponse>>;

  abstract deleteCupon(id: string): Observable<void>;
}
