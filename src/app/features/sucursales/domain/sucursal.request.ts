export interface HorarioRangoRequest {
  horaInicio: string;
  horaFin: string;
}

export interface HorariosRequest {
  diaSemana: number; // 1=Lunes .. 7=Domingo
  horarioRangos: HorarioRangoRequest[];
}

export interface EspecialesRangoRequest {
  horaInicio: string;
  horaFin: string;
}

export interface DiasEspecialesRequest {
  fecha: string; // yyyy-MM-dd
  cerradoTodoElDia: boolean;
  motivo?: string | null;
  especialesRangos: EspecialesRangoRequest[];
}

export interface RecurrenteRangoRequest {
  horaInicio: string;
  horaFin: string;
}

export interface DiasRecurrentesRequest {
  mes: number; // 1-12
  dia: number; // 1-31
  cerradoTodoElDia: boolean;
  motivo?: string | null;
  recurrenteRangos: RecurrenteRangoRequest[];
}

export interface RegisterSucursalRequest {
  NegocioId: string; // Guid
  Nombre: string;
  Direccion: string;
  Latitud?: number | null;
  Longitud?: number | null;
  Telefono?: string | null;
  Horarios?: HorariosRequest[] | null;
  DiasEspeciales?: DiasEspecialesRequest[] | null;
  DiasRecurrentes?: DiasRecurrentesRequest[] | null;
}

export interface UpdateSucursalRequest {
  Id: string; // Guid
  Nombre: string;
  Direccion: string;
  Latitud?: number | null;
  Longitud?: number | null;
  Telefono?: string | null;
  Activo: boolean;
  Horarios?: HorariosRequest[] | null;
  DiasEspeciales?: DiasEspecialesRequest[] | null;
  DiasRecurrentes?: DiasRecurrentesRequest[] | null;
}

