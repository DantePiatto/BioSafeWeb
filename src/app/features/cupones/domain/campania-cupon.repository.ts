import { Observable } from 'rxjs';
import { PaginationResults, Response, SortDir } from '../../../core/models';

import { CampaniaCupon, CampaniaCuponCreateDto, CampaniaCuponUpdateDto } from '../domain/campania-cupon.model';
export abstract class CampaniaCuponRepository {
  abstract getAllCampaniasPagination(
    page: number,
    pageSize: number,
    negocioId?: string,
    search?: string,
    sort?: string,
    dir?: SortDir
  ): Observable<PaginationResults<CampaniaCupon>>;

  abstract createCampania(dto: CampaniaCuponCreateDto): Observable<Response<CampaniaCupon>>;
  abstract updateCampania(dto: CampaniaCuponUpdateDto): Observable<Response<CampaniaCupon>>;
  abstract deleteCampania(id: string): Observable<Response<void>>;
  abstract getCampaniaById(id: string): Observable<Response<CampaniaCupon>>;
}
