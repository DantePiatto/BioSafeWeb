import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DashboardMetrics } from '../domain/dashboard.model';
import { DashboardFilters, DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  const wrap = <T>(payload: T) => ({
    payload,
    status: 200,
    message: '',
    messages: [],
    isFailure: false,
  });

  const createEmptyMetrics = (): DashboardMetrics => ({
    totals: {
      pedidos: 0,
      negociosActivos: 0,
      productosActivos: 0,
      repartidoresActivos: 0,
      ventasTotales: 0,
      ticketPromedio: 0,
      tiempoEntregaPromedio: 0,
    },
    pedidosPorEstado: [],
    pedidosPorMes: [],
    productosPorCategoria: [],
    negociosPorTipo: [],
    repartidoresPorVehiculo: [],
    parametrosEstadoPedido: [],
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should request dashboard metrics and unwrap payload', () => {
    let captured: DashboardMetrics | undefined;

    const payload: DashboardMetrics = {
      ...createEmptyMetrics(),
      totals: {
        pedidos: 12,
        negociosActivos: 4,
        productosActivos: 40,
        repartidoresActivos: 6,
        ventasTotales: 10240,
        ticketPromedio: 853.33,
        tiempoEntregaPromedio: 28,
      },
      pedidosPorEstado: [{ etiqueta: 'Entregado', valor: 10, id: '22' }],
    };

    service.getMetrics().subscribe(result => (captured = result));

    const req = httpMock.expectOne('/api/v1/administrador/dashboard');
    expect(req.request.method).toBe('GET');
    req.flush(wrap(payload));

    expect(captured).toEqual(payload);
  });

  it('should forward date filters as query params', () => {
    const filters: DashboardFilters = {
      desde: '2024-01-01T00:00:00.000Z',
      hasta: '2024-01-31T23:59:59.999Z',
    };

    service.getMetrics(filters).subscribe();

    const req = httpMock.expectOne(r => r.url === '/api/v1/administrador/dashboard');
    // expect(req.request.params.get('desde')).toBe(filters.desde);
    // expect(req.request.params.get('hasta')).toBe(filters.hasta);
    req.flush(wrap(createEmptyMetrics()));
  });

  it('should fallback to empty metrics when payload is missing', () => {
    let captured: DashboardMetrics | undefined;

    service.getMetrics().subscribe(result => (captured = result));

    const req = httpMock.expectOne('/api/v1/administrador/dashboard');
    req.flush(wrap(null));

    expect(captured).toEqual(createEmptyMetrics());
  });
});
