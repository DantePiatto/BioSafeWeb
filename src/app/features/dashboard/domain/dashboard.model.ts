import { Parametro } from '../../../core/models/parametro.model';

export interface DashboardTotals {
  pedidos: number;
  negociosActivos: number;
  productosActivos: number;
  repartidoresActivos: number;
  ventasTotales: number;
  ticketPromedio: number;
  tiempoEntregaPromedio: number;
}

export interface SerieDato {
  etiqueta: string;
  valor: number;
  id?: string | number;
}

export interface DashboardMetrics {
  totals: DashboardTotals;
  pedidosPorEstado: SerieDato[];
  pedidosPorMes: SerieDato[];
  productosPorCategoria: SerieDato[];
  negociosPorTipo: SerieDato[];
  repartidoresPorVehiculo: SerieDato[];
  parametrosEstadoPedido: Parametro[];
}

export interface PedidoDto {
  id?: string;
  total?: number;
  estadoId?: string;
  fechaPedido?: string;
  activo?: boolean;
}

export interface NegocioDto {
  id?: string;
  nombre?: string;
  tipoNegocio?: { nombre?: string | null } | null;
  tipoNegocioId?: string | number | null;
  tiempoEntrega?: number | null;
  activo: boolean;
}

export interface ProductoDto {
  id?: string;
  categoria?: { nombre?: string | null } | null;
  categoriaId?: string | null;
  precio?: number | null;
  activo: boolean;
}

export interface RepartidorDto {
  id?: string;
  vehiculo?: { nombre?: string | null } | null;
  vehiculoId?: string | null;
  activo: boolean;
}
