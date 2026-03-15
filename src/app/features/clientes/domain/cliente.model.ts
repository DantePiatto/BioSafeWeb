import { SortDir } from '../../../core/models';

export interface ClientePaginationRequest {
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
}

export interface Cliente {
  id: string;
  dni: string;
  nombres: string;
  apellidos: string;
  sexo: string;
  celular: string;
  correo: string;
  totalPedidos: number;
  pedidosCompletados: number;
  pedidosCancelados: number;
  pedidosEnProceso: number;
  montoTotalPedidos: number;
  ultimoPedido?: string | null;
}
