import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ClienteRepository } from '../domain/cliente.repository';
import { Cliente, ClientePaginationRequest } from '../domain/cliente.model';
import { PaginationResults, Response } from '../../../core/models';

@Injectable({
    providedIn: 'root',
})

export class ClienteHttpService extends ClienteRepository {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.API_URL}/api/v1/usuarios`;

  getPagination(request: ClientePaginationRequest): Observable<PaginationResults<Cliente>> {
    let params = new HttpParams()
      .set('PageNumber', request.page.toString())
      .set('PageSize', request.pageSize.toString());

    if (request.sort) params = params.set('OrderBy', request.sort);
    if (request.dir) params = params.set('OrderAsc', String(request.dir === 'asc'));
    if (request.search) params = params.set('Search', request.search);

    return this.http
      .get<Response<PaginationResults<any>>>(`${this.apiUrl}/get-pagination-clientes`, { params })
      .pipe(
        map(resp => ({
          ...resp.payload,
          results: (resp.payload?.results ?? []).map(mapClienteResponse),
        }))
      );
  }
}

function mapClienteResponse(payload: any): Cliente {
  return {
    id: payload.id,
    dni: payload.dni,
    nombres: payload.nombres,
    apellidos: payload.apellidos,
    sexo: payload.sexo,
    celular: payload.celular,
    correo: payload.correo,
    totalPedidos: payload.totalPedidos ?? 0,
    pedidosCompletados: payload.pedidosCompletados ?? 0,
    pedidosCancelados: payload.pedidosCancelados ?? 0,
    pedidosEnProceso: payload.pedidosEnProceso ?? 0,
    montoTotalPedidos: payload.montoTotalPedidos ?? 0,
    ultimoPedido: payload.ultimoPedido ?? null,
  };
}
