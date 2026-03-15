import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Response, SortDir } from '../../../core/models';
import { CampaniaCuponRepository } from '../domain/campania-cupon.repository';
import { CampaniaCupon, CampaniaCuponCreateDto, CampaniaCuponUpdateDto } from '../domain/campania-cupon.model';

@Injectable({ providedIn: 'root' })
export class CampaniaCuponFacade {
  private repository = inject(CampaniaCuponRepository);

  getAllCampaniasPagination(page = 1, pageSize = 10, negocioId?: string, search?: string, sort?: string, dir?: SortDir) {
    return this.repository.getAllCampaniasPagination(page, pageSize, negocioId, search, sort, dir);
  }

  createCampania(dto: CampaniaCuponCreateDto): Observable<Response<CampaniaCupon>> {
    return this.repository.createCampania(dto);
  }

  updateCampania(dto: CampaniaCuponUpdateDto): Observable<Response<CampaniaCupon>> {
    return this.repository.updateCampania(dto);
  }

  deleteCampania(id: string): Observable<Response<void>> {
    return this.repository.deleteCampania(id);
  }
  getCampaniaById(id: string): Observable<Response<CampaniaCupon>> {
    return this.repository.getCampaniaById(id);
  }
}
