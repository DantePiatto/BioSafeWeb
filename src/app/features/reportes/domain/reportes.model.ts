import { RolEnum } from '../../../core/enums/rol-enum';

export type ReportFormat = 'xlsx' | 'csv' | 'pdf';

export interface ReportFilterOption {
  /**
   * Identificador interno del filtro (por ejemplo: rangoFechas, estadoPedido).
   */
  id: string;
  /**
   * Etiqueta que se mostrará en la UI.
   */
  label: string;
  /**
   * Tipo de control: dateRange, select, multiselect, text, etc.
   */
  type: 'dateRange' | 'select' | 'multiSelect' | 'text';
  /**
   * Opciones disponibles cuando el tipo lo requiere (select/multiSelect).
   */
  optionsEndpoint?: string;
  /**
   * Indica si el filtro es obligatorio.
   */
  required?: boolean;
}

export interface ReportExportAction {
  /**
   * Texto del botón o acción que se mostrará en la tarjeta.
   */
  label: string;
  /**
   * Endpoint que será invocado para generar la exportación.
   */
  endpoint: string;
  /**
   * Formatos disponibles para el administrador.
   */
  formats: ReportFormat[];
  /**
   * Filtros adicionales que debe completar el usuario antes de exportar.
   */
  filters?: ReportFilterOption[];
  /**
   * Roles autorizados para ejecutar esta exportación.
   * Si no se especifica, el reporte heredará los roles del bloque que lo contiene.
   */
  roles?: RolEnum[];
}

export interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  icon?: string;
  /**
   * Roles que pueden visualizar la tarjeta en la sección de reportes.
   */
  roles: RolEnum[];
  /**
   * Exportaciones disponibles para la tarjeta (puede ser más de una por reporte).
   */
  exports: ReportExportAction[];
}

export interface ReportModuleDefinition {
  /**
   * Título general de la sección (por ejemplo: "Operación", "Ventas").
   */
  section: string;
  /**
   * Reportes incluidos en la sección.
   */
  reports: ReportDefinition[];
}

/**
 * Configuración base de reportes considerando los roles actuales:
 * - RolEnum.Administrador (platform admin).
 * - RolEnum.AdministradorSucursal (branch admin).
 *
 * Puede extenderse en el futuro agregando más secciones o reportes.
 */
export const ReportModules: ReportModuleDefinition[] = [
  {
    section: 'Ventas y Negocio',
    reports: [
      {
        id: 'ventas-por-periodo',
        title: 'Ventas por periodo',
        description: 'Análisis de ventas agrupadas por día, semana o mes con métricas clave.',
        icon: 'fa-solid fa-chart-line',
        roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio],
        exports: [
          {
            label: 'Exportar ventas por periodo',
            endpoint: '/api/v1/reportes/ventas-por-periodo',
            formats: ['xlsx'],
            filters: [
              { id: 'dateRange', label: 'Rango de fechas', type: 'dateRange', required: true },
              { id: 'agrupacion', label: 'Agrupación', type: 'select', required: false },
            ],
          },
        ],
      },
      {
        id: 'productos-mas-vendidos',
        title: 'Productos más vendidos',
        description: 'Ranking de productos con mayor volumen de ventas e ingresos.',
        icon: 'fa-solid fa-trophy',
        roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio],
        exports: [
          {
            label: 'Exportar productos más vendidos',
            endpoint: '/api/v1/reportes/productos-mas-vendidos',
            formats: ['xlsx'],
            filters: [
              { id: 'dateRange', label: 'Rango de fechas', type: 'dateRange', required: true },
              { id: 'top', label: 'Top productos', type: 'text', required: false },
            ],
          },
        ],
      },
      {
        id: 'rendimiento-sucursales',
        title: 'Rendimiento por sucursales',
        description: 'Comparativa de desempeño entre sucursales del negocio.',
        icon: 'fa-solid fa-store',
        roles: [RolEnum.Administrador, RolEnum.AdministradorNegocio],
        exports: [
          {
            label: 'Exportar rendimiento de sucursales',
            endpoint: '/api/v1/reportes/rendimiento-sucursales',
            formats: ['xlsx'],
            filters: [
              { id: 'dateRange', label: 'Rango de fechas', type: 'dateRange', required: true },
            ],
          },
        ],
      },
    ],
  },
  {
    section: 'Operación',
    reports: [
      {
        id: 'estado-pedidos',
        title: 'Estado de pedidos',
        description: 'Distribución de pedidos por estado con tasas de completitud.',
        icon: 'fa-solid fa-receipt',
        roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio],
        exports: [
          {
            label: 'Exportar estado de pedidos',
            endpoint: '/api/v1/reportes/estado-pedidos',
            formats: ['xlsx'],
            filters: [
              { id: 'dateRange', label: 'Rango de fechas', type: 'dateRange', required: true },
            ],
          },
        ],
      },
      {
        id: 'comisiones-repartidores',
        title: 'Comisiones de repartidores',
        description: 'Seguimiento de comisiones y entregas por repartidor.',
        icon: 'fa-solid fa-motorcycle',
        roles: [RolEnum.Administrador],
        exports: [
          {
            label: 'Exportar comisiones de repartidores',
            endpoint: '/api/v1/reportes/comisiones-repartidores',
            formats: ['xlsx'],
            filters: [
              { id: 'dateRange', label: 'Rango de fechas', type: 'dateRange', required: true },
            ],
          },
        ],
      },
    ],
  },
];

export interface VentasPorPeriodoResponse {
  periodos: PeriodoVenta[];
  totalVentas?: number | null;
  totalPedidos?: number | null;
  promedioTicket?: number | null;
  totalDescuentos?: number | null;
  ventaNeta?: number | null;
}

export interface PeriodoVenta {
  periodo?: string | null;
  ventas?: number | null;
  pedidos?: number | null;
  promedioTicket?: number | null;
  propinas?: number | null;
  descuentos?: number | null;
  delivery?: number | null;
}

export interface ProductoMasVendidoResponse {
  productoId?: string | null;
  nombre?: string | null;
  cantidadVendida?: number | null;
  totalVentas?: number | null;
  precioPromedio?: number | null;
  totalPropinas?: number | null;
}

export interface ProductosMasVendidosData {
  productos: ProductoMasVendidoResponse[];
  resumen: {
    totalProductosUnicos: number;
    totalUnidadesVendidas: number;
    ingresoTotal: number;
    totalPropinas: number;
  };
}

export interface EstadoPedidosResponse {
  fechaInicio: string;
  fechaFin: string;
  estados: EstadoPedido[];
  resumen: ResumenEstadoPedidos;
}

export interface EstadoPedido {
  estado: string;
  cantidad: number;
  porcentaje: number;
}

export interface ResumenEstadoPedidos {
  totalPedidos: number;
  completados: number;
  pendientes: number;
  cancelados: number;
  tasaCompletitud: number;
}

export interface RendimientoSucursal {
  sucursalId: string;
  nombreSucursal: string;
  nombreNegocio: string;
  cantidadPedidos: number;
  totalVentas: number;
  promedioTicket: number;
}

export interface ResumenRendimiento {
  totalSucursales: number;
  totalPedidos: number;
  totalVentas: number;
  sucursalTopVentas: string;
  sucursalTopPedidos: string;
}

export interface RendimientoSucursalesData {
  fechaInicio: string;
  fechaFin: string;
  sucursales: RendimientoSucursal[];
  resumen: ResumenRendimiento;
}

export interface ComisionRepartidor {
  repartidorId: string;
  nombreRepartidor: string;
  cantidadEntregas: number;
  totalComisiones: number;
  comisionPromedio: number | { source: string; parsedValue: number };
}

export interface ResumenComisiones {
  totalRepartidores: number;
  totalEntregas: number;
  totalComisiones: number;
  comisionPromedio: number;
}

export interface ComisionesRepartidoresData {
  fechaInicio: string;
  fechaFin: string;
  repartidores: ComisionRepartidor[];
  resumen: ResumenComisiones;
}

export interface ReporteFiltros {
  fechaInicio: Date;
  fechaFin: Date;
  sucursalId?: string;
  negocioId?: string;
  repartidorId?: string;
  agrupacion?: 'DIARIO' | 'SEMANAL' | 'MENSUAL';
  top?: number;
}

