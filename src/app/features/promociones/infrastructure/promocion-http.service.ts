import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Promocion,
  PromocionCreateDto,
  PromocionUpdateDto,
  PromocionSucursal,
} from '../domain/promocion.model';
import { GetPromocionesParams, PromocionRepository } from '../domain/promocion.repository';
import { PaginationResults } from '../../../core/models';
import { Response } from '../../../core';

@Injectable({ providedIn: 'root' })
export class PromocionHttpService implements PromocionRepository {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.API_URL}/api/v1/promociones`;

  getPagination(params: GetPromocionesParams): Observable<PaginationResults<Promocion>> {
    let httpParams = new HttpParams()
      .set('pageNumber', params.pageNumber.toString())
      .set('pageSize', params.pageSize.toString());

    if (params.sucursalId) {
      httpParams = httpParams.set('sucursalId', params.sucursalId);
    }

    if (params.negocioId) {
      httpParams = httpParams.set('negocioId', params.negocioId);
    }

    return this.http.get<Response<PaginationResults<any>>>(
      `${this.apiUrl}/get-pagination-by-administrador`,
      { params: httpParams }
    ).pipe(
      map(resp => {
        const payload = resp.payload ?? { results: [], totalItems: 0, pageNumber: params.pageNumber, pageSize: params.pageSize };
        return {
          ...payload,
          results: (payload.results ?? []).map(mapPromocionResponse),
        } as PaginationResults<Promocion>;
      })
    );
  }

  create(dto: PromocionCreateDto): Observable<Response<Promocion>> {
    const formData = new FormData();
    formData.append('SucursalId', dto.sucursalId);
    this.appendCommonFields(formData, dto);
    if (dto.imagen) {
      formData.append('Imagen', dto.imagen, dto.imagen.name);
    }

    return this.http.post<Response<Promocion>>(
      `${this.apiUrl}/register`,
      formData
    );
  }

  update(dto: PromocionUpdateDto): Observable<Response<Promocion>> {
    const formData = new FormData();
    formData.append('Id', dto.id);
    formData.append('SucursalId', dto.sucursalId);
    this.appendCommonFields(formData, dto);
    formData.append('Activo', String(dto.activo));
    formData.append('IsUpdateImagen', String(dto.isUpdateImagen));
    if (dto.isUpdateImagen && dto.imagen) {
      formData.append('Imagen', dto.imagen, dto.imagen.name);
    }

    return this.http.put<Response<Promocion>>(
      `${this.apiUrl}/update`,
      formData
    );
  }

  delete(id: string): Observable<Response<void>> {
    return this.http.delete<Response<void>>(`${this.apiUrl}/delete/${id}`);
  }

  getById(id: string): Observable<Response<Promocion>> {
    return this.http
      .get<Response<any>>(`${this.apiUrl}/get-by-id/${id}`)
      .pipe(
        map(resp => ({
          ...resp,
          payload: mapPromocionResponse(resp.payload),
        }))
      );
  }

  getSucursalesByPromocion(promocionId: string): Observable<PromocionSucursal[]> {
    const params = new HttpParams().set('PromocionId', promocionId);
    return this.http
      .get<Response<PromocionSucursal[]>>(
        `${this.apiUrl}/get-sucursales-by-promocion`,
        { params }
      )
      .pipe(map((resp) => resp.payload ?? []));
  }

  private appendCommonFields(
    formData: FormData,
    dto: {
      nombre: string;
      descripcion: string;
      tipoDescuentoId: string;
      valorDescuento: number;
      topeDescuento: number | null;
      montoMinimo: number;
      prioridad: number;
      acumulable: boolean;
      canal: string;
      fechaInicio: String;
      fechaFin: String;
      mostrarImagenCompleta: boolean;
      tipoPromocion?: number | null;
      categoriaIds?: string[];
      productoIds?: string[];
    }
  ): void {
    formData.append('Nombre', dto.nombre);
    formData.append('Descripcion', dto.descripcion);
    formData.append('TipoDescuentoId', dto.tipoDescuentoId);
    formData.append('ValorDescuento', String(dto.valorDescuento));
    if (dto.topeDescuento != null) {
      formData.append('TopeDescuento', String(dto.topeDescuento));
    }
    formData.append('MontoMinimo', String(dto.montoMinimo));
    formData.append('Prioridad', String(dto.prioridad));
    formData.append('Acumulable', String(dto.acumulable));
    formData.append('Canal', dto.canal);
    formData.append('FechaInicio', String(dto.fechaInicio));
    formData.append('FechaFin', String(dto.fechaFin));
    formData.append('MostrarImagenCompleta', String(dto.mostrarImagenCompleta));
    if (dto.tipoPromocion != null) {
      formData.append('TipoPromocion', String(dto.tipoPromocion));
    }
    if (dto.categoriaIds?.length) {
      dto.categoriaIds.forEach(id => formData.append('CategoriaIds', id));
    }
    if (dto.productoIds?.length) {
      dto.productoIds.forEach(id => formData.append('ProductoIds', id));
    }
  }
}

function mapPromocionResponse(dto: any): Promocion {
  if (!dto) {
    return {
      id: '',
      sucursalId: '',
      nombre: '',
      descripcion: '',
      tipoDescuentoId: '',
      valorDescuento: 0,
      topeDescuento: 0,
      montoMinimo: 0,
      prioridad: 0,
      acumulable: false,
      canal: '',
      fechaInicio: new Date(),
      fechaFin: new Date(),
      activo: true,
      mostrarImagenCompleta: true,
      imagenUrl: null,
      imagen: null,
      nombreImagen: null,
      tipoPromocion: null,
      tipoAplicacionId: null,
      categoriaIds: [],
      productoIds: [],
    };
  }

  const fechaInicio = dto.fechaInicio ?? dto.fechainicio ?? dto.FechaInicio;
  const fechaFin = dto.fechaFin ?? dto.fechafin ?? dto.FechaFin;

  return {
    id: dto.id ?? dto.Id ?? '',
    sucursalId: dto.sucursalId ?? dto.SucursalId ?? '',
    nombre: dto.nombre ?? dto.Nombre ?? '',
    descripcion: dto.descripcion ?? dto.Descripcion ?? '',
    tipoDescuentoId: String(dto.tipoDescuentoId ?? dto.TipoDescuentoId ?? dto.tipoDescuentoNombre ?? ''),
    valorDescuento: dto.valorDescuento ?? dto.ValorDescuento ?? 0,
    topeDescuento: dto.topeDescuento ?? dto.TopeDescuento ?? null,
    montoMinimo: dto.montoMinimo ?? dto.MontoMinimo ?? 0,
    prioridad: dto.prioridad ?? dto.Prioridad ?? 0,
    acumulable: dto.acumulable ?? dto.Acumulable ?? false,
    canal: dto.canal ?? dto.Canal ?? '',
    fechaInicio: fechaInicio ? new Date(fechaInicio) : new Date(),
    fechaFin: fechaFin ? new Date(fechaFin) : new Date(),
    activo: dto.activo ?? dto.Activo ?? true,
    mostrarImagenCompleta: dto.mostrarImagenCompleta ?? dto.MostrarImagenCompleta ?? true,
    imagenUrl: dto.imagenUrl ?? dto.ImagenUrl ?? dto.nombreImagen ?? dto.NombreImagen ?? null,
    imagen: null,
    nombreImagen: dto.nombreImagen ?? dto.NombreImagen ?? null,
    sucursalNombre: dto.sucursalNombre ?? dto.SucursalNombre ?? undefined,
    negocioId: dto.negocioId ?? dto.NegocioId ?? undefined,
    negocioNombre: dto.negocioNombre ?? dto.NegocioNombre ?? undefined,
    tipoPromocion: dto.tipoPromocion ?? dto.TipoPromocion ?? null,
    tipoAplicacionId:
      dto.tipoPromocion ?? dto.TipoPromocion
        ? String(dto.tipoPromocion ?? dto.TipoPromocion)
        : null,
    categoriaIds: dto.categoriaIds ?? dto.CategoriaIds ?? [],
    productoIds: dto.productoIds ?? dto.ProductoIds ?? [],
  };
}
