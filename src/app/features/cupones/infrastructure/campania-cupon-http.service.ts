import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PaginationResults, Response } from '../../../core/models';
import { CampaniaCuponRepository } from '../domain/campania-cupon.repository';
import { CampaniaCupon, CampaniaCuponCreateDto, CampaniaCuponUpdateDto } from '../domain/campania-cupon.model';

const ENDPOINTS = {
  pagination: '/get-pagination',
  register: '/register',
  update: '/update',
  delete: '/delete',
  getById: '/get-by-id'
};

@Injectable({ providedIn: 'root' })

export class CampaniaCuponHttpService implements CampaniaCuponRepository {

    private http = inject(HttpClient);
    private readonly baseUrl = `${environment.API_URL}/api/v1/cupon-campanias`;

    getAllCampaniasPagination(
        page: number = 1,
        pageSize: number = 10,
        negocioId?: string,
        search?: string,
        sort?: string,
        dir?: 'asc' | 'desc'
    ): Observable<PaginationResults<CampaniaCupon>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString());

        if (negocioId) params = params.set('negocioId', negocioId);
        if (search) params = params.set('search', search);
        if (sort) params = params.set('sort', sort);
        if (dir) params = params.set('dir', dir);

        return this.http
            .get<Response<PaginationResults<CampaniaCupon>>>(`${this.baseUrl}${ENDPOINTS.pagination}`, { params })
            .pipe(map((r) => r.payload));
    }

    createCampania(dto: CampaniaCuponCreateDto): Observable<Response<CampaniaCupon>> {
        const payload = {
            negocioId: dto.negocioId,
            nombre: dto.nombre,
            tipoDescuentoId: dto.tipoDescuentoId,
            valorDescuento: dto.valorDescuento,
            topeDescuento: dto.topeDescuento,
            montoMinimo: dto.montoMinimo,
            limiteTotalUsos: dto.limiteTotalUsos,
            limiteTotalUsuario: dto.limiteTotalPorUsuarios,
            canal: dto.canal,
            fechaInicio: dto.fechaInicio,
            fechaFin: dto.fechaFin,
        };
        return this.http.post<Response<CampaniaCupon>>(`${this.baseUrl}${ENDPOINTS.register}`, payload);
    }

    updateCampania(dto: CampaniaCuponUpdateDto): Observable<Response<CampaniaCupon>> {
        const payload = {
            id: dto.id,
            negocioId: dto.negocioId,
            nombre: dto.nombre,
            tipoDescuentoId: dto.tipoDescuentoId,
            valorDescuento: dto.valorDescuento,
            topeDescuento: dto.topeDescuento,
            montoMinimo: dto.montoMinimo,
            limiteTotalUsos: dto.limiteTotalUsos,
            limiteTotalUsuario: dto.limiteTotalPorUsuarios,
            canal: dto.canal,
            fechaInicio: dto.fechaInicio,
            fechaFin: dto.fechaFin,
        };
        return this.http.put<Response<CampaniaCupon>>(`${this.baseUrl}${ENDPOINTS.update}`, payload);
    }

    deleteCampania(id: string): Observable<Response<void>> {
        return this.http.delete<Response<void>>(`${this.baseUrl}${ENDPOINTS.delete}/${id}`);
    }

    getCampaniaById(id: string): Observable<Response<CampaniaCupon>> {
        return this.http.get<Response<any>>(`${this.baseUrl}${ENDPOINTS.getById}/${id}`).pipe(
            map(response => ({
                ...response,
                payload: {
                    ...response.payload,
                    negocioId: response.payload.negocioIds || response.payload.negocioId
                }
            }))
        );
    }
}
