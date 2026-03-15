import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { map, Observable } from 'rxjs';
import { Response } from '../../../core';
import { PaginationResults } from '../../../core/models';
import { ProductoRepository } from '../domain/producto.repository';
import { Producto, ProductoBySucursal } from '../domain/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoHttpService extends ProductoRepository {
    private http = inject(HttpClient);
    private readonly API_URL = environment.API_URL + '/api/v1/productos';

    getPagination(
            restauranteId: string, pageNumber: number, pageSize: number,
            orderBy?: string, orderAsc?: boolean, search?: string
        ): Observable<PaginationResults<Producto>> {
        let params = new HttpParams()
            .set('PageNumber', pageNumber.toString())
            .set('PageSize', pageSize.toString());

        if (restauranteId) params = params.set('NegocioId', restauranteId);

        if (orderBy) params = params.set('OrderBy', orderBy);
        if (orderAsc !== undefined) params = params.set('OrderAsc', String(orderAsc));
        if (search) params = params.set('Search', search);

        return this.http.get<Response<any>>(this.API_URL + '/get-pagination-by-administrador', { params }).pipe(
            map(resp => {
                const payload = resp.payload ?? {};

                const results: Producto[] = payload.results ?? payload.items ?? [];
                const pageNumber = payload.pageNumber ?? payload.currentPage ?? 1;
                const pageSize = payload.pageSize ?? payload.limit ?? Number(params.get('PageSize') ?? 10);
                const totalItems = payload.totalItems ?? payload.totalNumberOfRecords ?? payload.total ?? results.length;
                const totalPages = payload.totalPages ?? payload.totalNumberOfPages ?? Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));

                const pagination: PaginationResults<Producto> = {
                    pageNumber: Number(pageNumber),
                    pageSize: Number(pageSize),
                    totalItems: Number(totalItems),
                    totalPages: Number(totalPages),
                    results,
                };

                return pagination;
            })
        );
    }

    create(formData: FormData): Observable<Response<string>> {
        return this.http.post<Response<string>>(this.API_URL + '/register', formData);
    }

    update(formData: FormData): Observable<Response<string>> {
        return this.http.put<Response<string>>(this.API_URL + '/update', formData);
    }


    getById(id: string): Observable<Producto> {
        return this.http.get<Response<Producto>>(this.API_URL + `/get-by-id/${id}`).pipe(
            map(resp => resp.payload)
        );
    }

    getAllBySucursal(sucursalId: string): Observable<ProductoBySucursal[]> {
        return this.http
            .get<Response<ProductoBySucursal[]>>(this.API_URL + `/get-all-by-sucursal/${sucursalId}`)
            .pipe(map(resp => resp.payload ?? []));
    }

    delete(id: string): Observable<Response<string>> {
        return this.http.delete<Response<string>>(this.API_URL + `/delete/${id}`).pipe();
    }

    // getSucursalesByProducto(productoId: string): Observable<string[]> {
    //     return this.http.get<Response<string[]>>(
    //         this.API_URL + `/get-sucursales/${productoId}`
    //     ).pipe(
    //         map(resp => resp.payload || [])
    //     );
    // }
}
