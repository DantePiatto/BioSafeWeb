export interface AdminRetiroListItem {
  retiroId: string;
  repartidorId: string;
  cuentaId: string;
  repartidorNombres: string;
  repartidorApellidos: string;
  estado: string;
  montoSolicitado: number;
  montoNeto: number;
  moneda: string;
  cuentaDestino: string;
  cuentaTipo: string;
  cuentaTitular: string;
  cuentaDocumento: string | null;
  cuentaNumero: string;
  cuentaBanco: string | null;
  cuentaCreadoEn: string;
  saldoDisponibleCents: number;
  saldoEnProcesoCents: number;
  saldoTotalCents: number;
  fechaSolicitud: string;
}

export interface RetirosQueryRequest {
  page: number;
  pageSize: number;
  estado?: string | null;
  repartidorId?: string | null;
  desde?: string | null;
  hasta?: string | null;
}

export interface AdminRepartidorItem {
  id: string;
  usuarioId?: string | null;
  nombres?: string | null;
  apellidos?: string | null;
  vehiculo?: string | null;
  vehiculoId?: string | null;
  placa?: string | null;
  activo: boolean;
}

export interface AdminRetiroDetail {
  retiroId: string;
  repartidorId: string;
  repartidorNombres: string;
  repartidorApellidos: string;
  repartidorCelular?: string | null;
  repartidorCorreo?: string | null;
  repartidorDni?: string | null;
  estado: string;
  moneda: string;
  montoSolicitado: number;
  feeProcesamiento: number;
  montoNeto: number;
  notaAdmin?: string | null;
  externalPayoutId?: string | null;
  fechaSolicitud: string;
  fechaActualizacion: string;
  cuentaId?: string | null;
  cuentaDestino: string;
  cuentaTipo: string;
  cuentaTitular: string;
  cuentaDocumento?: string | null;
  cuentaNumero: string;
  cuentaBanco?: string | null;
  cuentaCreadoEn: string;
  saldoDisponibleCents: number;
  saldoEnProcesoCents: number;
  saldoTotalCents: number;
}
