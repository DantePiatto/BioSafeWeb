import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardService } from '../../application/dashboard.service';
import { DashboardMetrics } from '../../domain/dashboard.model';
import { Dashboard } from './dashboard';

const mockMetrics: DashboardMetrics = {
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
};

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        {
          provide: DashboardService,
          useValue: { getMetrics: () => of(mockMetrics) }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
