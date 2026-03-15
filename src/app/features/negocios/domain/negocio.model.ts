import { SortDir } from "../../../core/models";

export interface NegocioResponse {
  id: string;
  nombre: string;
  descripcion: string;
  logoUrl: string;
  tiempoEntrega: number;

  horarios: Horarios[];
  diasEspeciales: DiasEspeciales[];
  diasRecurrentes: DiasRecurrentes[];
  tipoNegocioId: number;

  activo: boolean;
}

export interface NegocioPaginationRequest {
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;
}

export interface Horarios {
  diaSemana: number; // 0 = Domingo, 1 = Lunes, etc
  horarioRangos: HorarioRango[];
}

export interface HorarioRango {
  horaInicio: string; // formato HH:mm
  horaFin: string;
}

export interface DiasEspeciales {
  fecha: string; // yyyy-MM-dd
  cerradoTodoElDia: boolean;
  motivo: string;
  especialesRangos: EspecialesRango[];
}

export interface EspecialesRango {
  horaInicio: string;
  horaFin: string;
}

export interface DiasRecurrentes {
  mes: number; // 1-12
  dia: number; // 1-31
  cerradoTodoElDia: boolean;
  motivo: string;
  recurrenteRangos: RecurrenteRango[];
}

export interface RecurrenteRango {
  horaInicio: string;
  horaFin: string;
}
