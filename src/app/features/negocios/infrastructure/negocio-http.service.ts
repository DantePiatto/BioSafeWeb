import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { NegocioRepository } from '../domain/negocio.repository';
import { map, Observable } from 'rxjs';
import { NegocioResponse } from '../domain/negocio.model';
import { Response } from '../../../core';
import { PaginationResults } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class NegocioHttpService extends NegocioRepository {




    private http = inject(HttpClient);

    private readonly API_URL = environment.API_URL + '/api/v1/negocios';


    getPagination(pageNumber: number, pageSize: number, orderBy?: string, orderAsc?: boolean, search?: string): Observable<PaginationResults<NegocioResponse>> {

        let params = new HttpParams()
            .set('PageNumber', pageNumber.toString())
            .set('PageSize', pageSize.toString());

        if (orderBy) params = params.set('OrderBy', orderBy);
        if (orderAsc !== undefined) params = params.set('OrderAsc', String(orderAsc));
        if (search) params = params.set('Search', search);



        return this.http.get<Response<PaginationResults<NegocioResponse>>>(this.API_URL + '/get-pagination-by-administrador', { params }).pipe(
            map(resp => resp.payload)
        );
    }

    create(formData: FormData): Observable<Response<string>> {
        return this.http.post<Response<string>>(this.API_URL + '/register', formData);
    }

    update(formData: FormData): Observable<Response<string>> {
        return this.http.put<Response<string>>(this.API_URL + '/update', formData);
    }


    getById(id: string): Observable<NegocioResponse> {
        return this.http.get<Response<NegocioResponse>>(this.API_URL + `/get-by-id/${id}`).pipe(
            map(resp => resp.payload)
        );
    }
}
