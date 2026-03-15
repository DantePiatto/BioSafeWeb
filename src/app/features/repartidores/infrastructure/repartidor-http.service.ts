import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Response } from '../../../core';
import { map, Observable } from 'rxjs';
import { UsuarioRepartidor, RepartidorRequestCreate, RepartidorRequestUpdate } from '../domain/repartidor.model';
import { RepartidorRepository } from '../domain/repartidor.repository';
import { PaginationResults } from '../../../core/models';

@Injectable({
    providedIn: 'root',
})
export class RepartidorHttpService extends RepartidorRepository {

    private http = inject(HttpClient);

    private readonly API_URL = environment.API_URL + '/api/v1/repartidores';

    getPagination(pageNumber: number, pageSize: number, orderBy?: string, orderAsc?: boolean, search?: string): Observable<PaginationResults<UsuarioRepartidor>> {

        let params = new HttpParams()
            .set('PageNumber', pageNumber.toString())
            .set('PageSize', pageSize.toString());

        if (orderBy) params = params.set('OrderBy', orderBy);
        if (orderAsc !== undefined) params = params.set('OrderAsc', String(orderAsc));
        if (search) params = params.set('Search', search);

        return this.http.get<Response<PaginationResults<UsuarioRepartidor>>>(this.API_URL + '/get-pagination-repartidores', { params }).pipe(
            map(resp => resp.payload)
        );
    }

    create(payload: RepartidorRequestCreate): Observable<Response<string>> {
        return this.http.post<Response<string>>(this.API_URL + '/register', payload);
    }

    update(payload: RepartidorRequestUpdate): Observable<Response<string>> {
        return this.http.put<Response<string>>(this.API_URL + '/update', payload);
    }

    getById(id: string): Observable<UsuarioRepartidor> {
        return this.http.get<Response<UsuarioRepartidor>>(this.API_URL + `/get-by-id/${id}`).pipe(
            map(resp => resp.payload)
        );
    }

    delete(id: string): Observable<Response<string>> {
        return this.http.delete<Response<string>>(this.API_URL + `/delete/${id}`).pipe();
    }

}