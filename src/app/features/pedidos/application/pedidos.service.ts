import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Pedido,
  PedidoDescuento,
  PedidoEstado,
  PedidoHistorial,
  PedidoItem,
  PedidoListResponse,
  PedidoMetrics,
  PedidoPagination,
} from '../domain/pedido.model';
import { Response } from '../../../core/models';

interface UpdateStatusPayload {
  comentario?: string | null;
}

interface PedidoResultsWrapper {
  results?: any[];
  pageNumber?: number;
  pageSize?: number;
  totalItems?: number;
  totalPages?: number;
  total?: number;
}

interface PedidoApiResponse {
  pedidos?: Pedido[] | PedidoResultsWrapper | null;
  metrics?: Partial<PedidoMetrics> | null;
  pagination?: Partial<PedidoPagination> | null;
}

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private http = inject(HttpClient);
  private readonly apiBase = `${environment.API_URL}/api/v1/pedidos`;
  private readonly knownEstados: PedidoEstado[] = [
    'Pendiente',
    'Aceptado',
    'Preparando',
    'EnCamino',
    'Entregado',
    'Rechazado',
    'Recibido',
    'Cancelado',
  ];

  getPedidos(
    params: { page?: number; pageSize?: number; estado?: PedidoEstado; estadoId?: number; negocioId?: string } = {}
  ): Observable<PedidoListResponse> {
    const requestedPage = params.page ?? 1;
    const requestedPageSize = params.pageSize ?? 10;

    let httpParams = new HttpParams()
      .set('PageNumber', String(requestedPage))
      .set('PageSize', String(requestedPageSize));

    if (params.estadoId) {
      httpParams = httpParams.set('Estado', String(params.estadoId));
    }
    if (params.negocioId) {
      httpParams = httpParams.set('NegocioId', params.negocioId);
    }

    return this.http
      .get<Response<PedidoApiResponse>>(`${this.apiBase}/get-pagination-administrador`, { params: httpParams })
      .pipe(
        map(resp => this.mapResponse(resp.payload, requestedPage, requestedPageSize)),
        catchError(() => of(this.emptyResponse(requestedPage, requestedPageSize)))
      );
  }

  getPedidoDetalle(id: string): Observable<Pedido> {
    return this.http
      .get<Response<unknown>>(`${this.apiBase}/detalle-pedido/${id}`)
      .pipe(map(resp => this.normalizePedido((resp.payload as any) ?? {})));
  }

  acceptPedido(id: string, comentario?: string): Observable<Pedido> {
    return this.updateStatus(`${this.apiBase}/${id}/preparar`, { comentario });
  }

  rejectPedido(id: string, comentario?: string): Observable<Pedido> {
    return this.updateStatus(`${this.apiBase}/${id}/cancelar`, { comentario });
  }

  // advancePedido(id: string, comentario?: string): Observable<Pedido> {
  //   return this.updateStatus(`${this.apiBase}/${id}/avanzar`, { comentario });
  // }

  private updateStatus(endpoint: string, body: UpdateStatusPayload): Observable<Pedido> {
    return this.http
      .patch<Response<Pedido>>(endpoint, body)
      .pipe(map(resp => this.normalizePedido(resp.payload)));
  }

  private mapResponse(
    payload: PedidoApiResponse | null | undefined,
    requestedPage: number,
    requestedPageSize: number
  ): PedidoListResponse {
    if (!payload) {
      return this.emptyResponse(requestedPage, requestedPageSize);
    }

    const rawList = this.extractRawPedidos(payload.pedidos);
    const pedidos = rawList.map(item => this.normalizePedido(item));
    const metrics = this.normalizeMetrics(payload, pedidos.length);
    const pagination = this.extractPagination(payload, requestedPage, requestedPageSize, rawList.length, metrics.total);

    return {
      pedidos,
      metrics,
      pagination,
    };
  }

  private normalizeMetrics(payload: PedidoApiResponse, fallbackTotal: number): PedidoMetrics {
    const pick = (...keys: string[]): number => {
      for (const key of keys) {
        const value = (payload.metrics as any)?.[key];
        if (typeof value === 'number' && !Number.isNaN(value)) {
          return value;
        }
      }
      return 0;
    };

    const totalCandidates = [
      payload.metrics?.total,
      payload.pagination?.totalItems,
      (payload.metrics as any)?.totalItems,
      fallbackTotal,
    ];

    const total = totalCandidates.find(candidate => typeof candidate === 'number' && !Number.isNaN(candidate)) ?? fallbackTotal;

    const metrics: PedidoMetrics = {
      total,
      recibido: pick('recibido', 'pendientes'),
      preparando: pick('preparando', 'aceptados', 'enProceso'),
      enCamino: pick('enCamino'),
      entregado: pick('entregado', 'entregados'),
      cancelado: pick('cancelado', 'rechazados'),
    };

    return metrics;
  }

  private extractRawPedidos(pedidos: PedidoApiResponse['pedidos']): any[] {
    if (!pedidos) return [];
    if (Array.isArray(pedidos)) return pedidos;
    if (Array.isArray(pedidos.results)) return pedidos.results;
    return [];
  }

  private extractPagination(
    payload: PedidoApiResponse,
    requestedPage: number,
    requestedPageSize: number,
    resultsLength: number,
    totalFromMetrics: number
  ): PedidoPagination {
    const wrapper = Array.isArray(payload.pedidos) ? undefined : (payload.pedidos as PedidoResultsWrapper | undefined);
    const paginationInfo = payload.pagination ?? {};

    const pageNumberCandidate = paginationInfo.pageNumber ?? wrapper?.pageNumber ?? requestedPage;
    const pageNumber = pageNumberCandidate > 0 ? pageNumberCandidate : requestedPage;

    const rawPageSize = paginationInfo.pageSize ?? wrapper?.pageSize;
    const wrapperResultsLength = Array.isArray(wrapper?.results) ? wrapper?.results.length : undefined;
    const pageSize =
      (rawPageSize && rawPageSize > 0 ? rawPageSize : undefined) ??
      (wrapperResultsLength && wrapperResultsLength > 0 ? wrapperResultsLength : undefined) ??
      requestedPageSize;

    const totalFromPagination =
      typeof paginationInfo.totalItems === 'number' && paginationInfo.totalItems >= 0 ? paginationInfo.totalItems : undefined;
    const totalFromWrapper =
      typeof wrapper?.totalItems === 'number' && wrapper.totalItems >= 0
        ? wrapper.totalItems
        : typeof wrapper?.total === 'number' && wrapper.total >= 0
          ? wrapper.total
          : undefined;
    const totalFromPayloadMetrics =
      typeof payload.metrics?.total === 'number' && payload.metrics.total >= 0 ? payload.metrics.total : undefined;

    const totalItems =
      totalFromPagination ?? totalFromWrapper ?? totalFromPayloadMetrics ?? totalFromMetrics ?? resultsLength;

    const totalPagesCandidate =
      paginationInfo.totalPages ?? wrapper?.totalPages ?? (pageSize > 0 ? Math.ceil(totalItems / pageSize) : 1);
    const totalPages = totalPagesCandidate > 0 ? totalPagesCandidate : 1;

    return {
      pageNumber,
      pageSize,
      totalItems,
      totalPages,
    };
  }

  private emptyResponse(page = 1, pageSize = 10): PedidoListResponse {
    return {
      pedidos: [],
      metrics: {
        total: 0,
        recibido: 0,
        preparando: 0,
        enCamino: 0,
        entregado: 0,
        cancelado: 0,
      },
      pagination: {
        pageNumber: page,
        pageSize,
        totalItems: 0,
        totalPages: 1,
      },
    };
  }

  private normalizePedido(raw: any): Pedido {
    const estado = this.normalizeEstado(raw?.estado);

    return {
      id: raw?.id ?? '',
      codigo: raw?.codigo ?? '',
      estado,
      cliente: {
        id: raw?.cliente?.id ?? raw?.clienteId ?? '',
        nombre: raw?.cliente?.nombre ?? raw?.clienteNombre ?? 'Cliente',
        telefono: raw?.cliente?.telefono ?? raw?.clienteTelefono ?? null,
      },
      sucursal: {
        id: raw?.sucursal?.id ?? raw?.sucursalId ?? '',
        nombre: raw?.sucursal?.nombre ?? raw?.sucursalNombre ?? '',
      },
      negocio: raw?.negocio
        ? {
            id: raw.negocio.id ?? raw.negocioId ?? '',
            nombre: raw.negocio.nombre ?? raw.negocioNombre ?? '',
          }
        : raw?.negocioId
          ? {
              id: raw.negocioId,
              nombre: raw.negocioNombre ?? '',
            }
          : null,
      direccionEntrega: raw?.direccionEntrega ?? '',
      metodoPago: raw?.metodoPago ?? '',
      total: typeof raw?.total === 'number' ? raw.total : Number(raw?.total ?? 0) || 0,
      subtotalPedido: typeof raw?.subtotalPedido === 'number'
        ? raw.subtotalPedido
        : Number(raw?.subtotalPedido ?? 0) || 0,
      delivery: typeof raw?.delivery === 'number' 
        ? raw.delivery 
        : Number(raw?.delivery ?? 0) || 0,
      propina: typeof raw?.propina === 'number'
        ? raw.propina
        : Number(raw?.propina ?? 0) || 0,
      creadoEn: raw?.creadoEn ?? raw?.createdAt ?? new Date().toISOString(),
      notas: raw?.notas ?? raw?.nota ?? null,
      notaPedido: raw?.notaPedido ?? null,
      descuentos: this.normalizeDescuentos(raw?.descuentos),
      envioGratis: Boolean(raw?.esEnvioGratis) || this.hasEnvioGratis(raw?.descuentos),
      items: this.normalizeItems(raw?.items),
      historial: this.normalizeHistorialList(raw?.historial),
    };
  }

  private normalizeItems(items: any): PedidoItem[] {
    if (!Array.isArray(items)) return [];
    return items.map((item, index) => this.normalizeItem(item, index));
  }

  private normalizeItem(item: any, index: number): PedidoItem {
    const cantidad = Number(item?.cantidad ?? item?.qty ?? 0) || 0;
    const precioUnitario = Number(item?.precioUnitario ?? item?.precio ?? 0) || 0;
    const subtotalFallback = cantidad * precioUnitario;

    return {
      id: item?.id ?? `item-${index}`,
      nombre: item?.nombre ?? item?.productoNombre ?? 'Producto',
      cantidad,
      precioUnitario,
      subtotal: Number(item?.subtotal ?? item?.monto ?? item?.total ?? subtotalFallback) || subtotalFallback,
      notas: item?.notas ?? item?.nota ?? item?.comentario ?? null,
      modificadores: Array.isArray(item?.modificadores)
        ? item.modificadores.map((m: any, i: number) => ({
            id: m.id ?? `mod-${i}`,
            nombre: m.nombre ?? '',
            cantidad: Number(m.cantidad ?? 0) || 0,
            precioUnitario: Number(m.precioUnitario ?? 0) || 0,
            subtotal: Number(m.subtotal ?? 0) || 0,
          }))
        : [],
    };
  }

  private normalizeDescuentos(descuentos: any): PedidoDescuento[] {
    if (!Array.isArray(descuentos)) {
      return [];
    }

    return descuentos.map((descuento: any, index: number): PedidoDescuento => ({
      descripcion: descuento?.descripcion ?? 'Descuento',
      monto: typeof descuento?.monto === 'number' ? descuento.monto : Number(descuento?.monto ?? 0) || 0,
      montoCents:
        typeof descuento?.montoCents === 'number'
          ? descuento.montoCents
          : typeof descuento?.montoCent === 'number'
            ? descuento.montoCent
            : undefined,
      promocionId: descuento?.promocionId ?? null,
      cuponId: descuento?.cuponId ?? null,
      origenId: typeof descuento?.origenId === 'number' ? descuento.origenId : null,
      referenciaId: descuento?.referenciaId ?? null,
      esEnvioGratis: Boolean(descuento?.esEnvioGratis),
    }));
  }

  private hasEnvioGratis(descuentos: any): boolean {
    if (!Array.isArray(descuentos)) {
      return false;
    }
    return descuentos.some(desc => Boolean(desc?.esEnvioGratis));
  }

  private normalizeHistorialList(historial: any): PedidoHistorial[] {
    if (!Array.isArray(historial)) return [];
    return historial.map((evento, index) => this.normalizeHistorial(evento, index));
  }

  private normalizeHistorial(evento: any, index: number): PedidoHistorial {
    return {
      id: evento?.id ?? `hist-${index}`,
      estado: this.normalizeEstado(evento?.estado),
      comentario: evento?.comentario ?? evento?.motivo ?? null,
      usuario: evento?.usuario ?? evento?.usuarioNombre ?? null,
      fecha: evento?.fecha ?? evento?.createdAt ?? new Date().toISOString(),
    };
  }

  private normalizeEstado(raw: unknown): PedidoEstado {
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (trimmed.length > 0) {
        const normalized = trimmed.toLowerCase().replace(/[\s_-]+/g, '');
        switch (normalized) {
          case 'pendiente':
            return 'Recibido';
          case 'recibido':
            return 'Recibido';
          case 'aceptado':
            return 'Preparando';
          case 'preparando':
            return 'Preparando';
          case 'en camino':
          case 'camino':
            return 'EnCamino';
          case 'entregado':
            return 'Entregado';
          case 'rechazado':
          case 'cancelado':
            return 'Cancelado';
        }
        const match = this.knownEstados.find(estado => estado.toLowerCase() === normalized);
        if (match) {
          return match;
        }
      }
    }
    return 'Recibido';
  }
}
