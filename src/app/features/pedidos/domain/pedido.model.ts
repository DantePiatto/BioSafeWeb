export type PedidoEstado =
  | 'Pendiente'
  | 'Aceptado'
  | 'Preparando'
  | 'EnCamino'
  | 'Entregado'
  | 'Rechazado'
  | 'Recibido'
  | 'Cancelado';

export interface PedidoItem {
  id: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  notas?: string | null;
  modificadores?: ModificadorItem[];
}

export interface PedidoDescuento {
  descripcion: string;
  monto: number;
  montoCents?: number;
  promocionId?: string | null;
  cuponId?: string | null;
  origenId?: number | null;
  referenciaId?: string | null;
  esEnvioGratis?: boolean;
}

export interface ModificadorItem {
  id: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoHistorial {
  id: string;
  estado: PedidoEstado;
  comentario?: string | null;
  usuario?: string | null;
  fecha: string;
}

export interface Pedido {
  id: string;
  codigo: string;
  estado: PedidoEstado;
  cliente: {
    id: string;
    nombre: string;
    telefono?: string | null;
  };
  sucursal: {
    id: string;
    nombre: string;
  };
  negocio?: {
    id: string;
    nombre: string;
  } | null;
  direccionEntrega: string;
  metodoPago: string;
  total: number;
  subtotalPedido: number;
  delivery: number;
  propina: number;
  creadoEn: string;
  notas?: string | null; // referencia direccion
  notaPedido?: string | null;
  descuentos?: PedidoDescuento[];
  envioGratis?: boolean;
  items: PedidoItem[];
  historial: PedidoHistorial[];
}

export interface PedidoMetrics {
  total: number;
  recibido: number;
  preparando: number;
  enCamino: number;
  entregado: number;
  cancelado: number;
}

export interface PedidoPagination {
  pageNumber: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PedidoListResponse {
  pedidos: Pedido[];
  metrics: PedidoMetrics;
  pagination: PedidoPagination;
}
