import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { NegocioRepository, } from '../domain/negocio.repository';
import { NegocioResponse, NegocioPaginationRequest } from '../domain/negocio.model';
import { PaginationResults, Response, SortDir } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class NegocioFacade {
    private restauranteRepo = inject(NegocioRepository);

    getPagination({ page, pageSize, dir, search, sort }: NegocioPaginationRequest): Observable<PaginationResults<NegocioResponse>> {
        let orderAsc: boolean = dir == 'asc';
        return this.restauranteRepo.getPagination(page, pageSize, sort, orderAsc, search);
    }

    createRestaurante(formData: FormData): Observable<Response<string>> {
         return this.restauranteRepo.create(formData);
    }

    updateRestaurante(formData: FormData): Observable<Response<string>> {
         return this.restauranteRepo.update(formData);
    }


    getById(id: string){
        return this.restauranteRepo.getById(id)
    }



}
