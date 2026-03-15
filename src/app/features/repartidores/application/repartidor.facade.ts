import { inject, Injectable } from '@angular/core';
import { RepartidorRepository } from '../domain/repartidor.repository';
import { Response } from '../../../core';
import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { UsuarioRepartidor, RepartidorPaginationRequest, RepartidorRequestCreate, RepartidorRequestUpdate } from '../domain/repartidor.model';

@Injectable({
  providedIn: 'root',
})
export class RepartidorFacade {
    private repartidorRepo = inject(RepartidorRepository);

    getPagination({ page, pageSize, dir, search, sort }: RepartidorPaginationRequest): Observable<PaginationResults<UsuarioRepartidor>> {
        let orderAsc: boolean = dir == 'asc';
        return this.repartidorRepo.getPagination(page, pageSize, sort, orderAsc, search);
    }

    createRepartidor(payload: RepartidorRequestCreate): Observable<Response<string>> {
         return this.repartidorRepo.create(payload);
    }

    updateRepartidor(payload: RepartidorRequestUpdate): Observable<Response<string>> {
         return this.repartidorRepo.update(payload);
    }

    delete(id: string){
        return this.repartidorRepo.delete(id);
    }

    getById(id: string){ 
        return this.repartidorRepo.getById(id);
    }

}