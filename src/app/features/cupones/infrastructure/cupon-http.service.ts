import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Cupon, GenerarCuponesDto } from '../domain/cupon.model';
import {
  CuponRepository,
  GenerarCuponesResponse,
} from '../domain/cupon.repository';
import { PaginationResults, Response } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class CuponHttpService implements CuponRepository {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/v1/cupones`;

  getCuponesPorCampaniaPagination(
    campaniaId: string,
    page = 1,
    pageSize = 10
  ): Observable<PaginationResults<Cupon>> {
    const params = new HttpParams()
      .set('PageNumber', page.toString())
      .set('PageSize', pageSize.toString())
      .set('CuponCampaniaId', campaniaId);

    return this.http
      .get<Response<PaginationResults<Cupon>>>(
        `${this.baseUrl}/get-pagination`,
        { params }
      )
      .pipe(map((r) => r.payload));
  }

  createCupon(
    campaniaId: string,
    codigo: string,
    usuarioId?: string,
    limiteUsos?: number
  ): Observable<Cupon> {
    interface CreateCuponPayload {
      CuponCampaniaId: string;
      Codigo: string;
      LimiteUsos: number | null;
      UsuarioId?: string;
    }

    const payload: CreateCuponPayload = {
      CuponCampaniaId: campaniaId,
      Codigo: codigo,
      LimiteUsos: limiteUsos ?? null,
    };

    if (usuarioId) {
      payload.UsuarioId = usuarioId;
    }

    return this.http
      .post<Response<Cupon>>(`${this.baseUrl}/register`, payload)
      .pipe(map((r) => r.payload));
  }

  generarCuponesBatch(
    dto: GenerarCuponesDto
  ): Observable<Response<GenerarCuponesResponse>> {
    interface GenerarCuponesPayload {
      CampaniaId: string;
      Cantidad: number;
      LimiteUsosPorCupon: number;
      Prefijo?: string;
      AsignarUsuarioId?: string;
    }

    const payload: GenerarCuponesPayload = {
      CampaniaId: dto.campaniaId,
      Cantidad: dto.cantidad,
      LimiteUsosPorCupon: dto.limiteUsosPorCupon ?? 1,
    };

    if (dto.prefijo) {
      payload.Prefijo = dto.prefijo;
    }

    if (dto.asignarUsuarioId) {
      payload.AsignarUsuarioId = dto.asignarUsuarioId;
    }

    return this.http.post<Response<GenerarCuponesResponse>>(
      `${this.baseUrl}/generate-batch`,
      payload
    );
  }

  deleteCupon(id: string): Observable<void> {
    return this.http
      .delete<Response<void>>(`${this.baseUrl}/delete/${id}`)
      .pipe(map(() => undefined));
  }
}
