export interface ProductoGrupo {
  id: string;
  prioridad: number;
  activo: boolean;
  grupo: Grupo;
}

export interface Grupo {
  id: string;
  negocioId: string;
  nombre: string;
  tipoSeleccionId: number;
  minSel: number;
  maxSel: number;
  requerido: boolean;
  activo: boolean;
  modificadores: Modificador[];
}

export interface Modificador {
  id: string;
  grupoId: string;
  nombre: string;
  precioExtra: number;
  cantidadMaxima: number;
  activo: boolean;
}
