import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Chart, ChartConfiguration, ChartOptions, TooltipItem, registerables } from 'chart.js';
import { Store } from '@ngrx/store';
import { DashboardService } from '../../application/dashboard.service';
import { DashboardMetrics, SerieDato } from '../../domain/dashboard.model';
import { NegocioSelectorComponent } from '../../../../shared/components/negocio-selector/negocio-selector';
import { selectRoleId } from '../../../../core/state';
import { RolEnum } from '../../../../core/enums/rol-enum';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NegocioSelectorComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit, OnDestroy {
  private dashboardService = inject(DashboardService);
  private destroyRef = inject(DestroyRef);
  private store = inject(Store);
  private currentRequestToken = 0;

  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);

  isLoading = signal(true);
  errorMessage = signal<string | null>(null);
  metrics = signal<DashboardMetrics | null>(null);
  hasOrdersData = computed(() => (this.metrics()?.pedidosPorMes ?? []).some(item => (item.valor ?? 0) > 0));

  selectedNegocioId = signal<string>('');
  selectedSucursalId = signal<string>('');

  readonly isAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.Administrador);
  readonly isAdminNegocio = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorNegocio);
  readonly isAdminSucursal = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorSucursal);

  readonly showNegocioFilter = computed(() => this.isAdmin() || this.isAdminNegocio());
  readonly showSucursalFilter = computed(() => {
    if (this.isAdminSucursal()) {
      return true;
    }
    if (this.isAdminNegocio()) {
      return true;
    }
    if (this.isAdmin()) {
      return !!this.selectedNegocioId();
    }
    return false;
  });

  private ordersChartRef?: ElementRef<HTMLCanvasElement>;
  private ordersChart?: Chart;
  private pendingOrdersSeries: SerieDato[] = [];
  private readonly palette = ['#fb923c', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#818cf8', '#f472b6', '#14b8a6'];

  pedidosEstadoDistribucion = computed<SerieDato[]>(() => {
    const metrics = this.metrics();
    if (!metrics) {
      return [];
    }

    const estadosConfigurados = metrics.parametrosEstadoPedido ?? [];
    const estadosConPedidos = metrics.pedidosPorEstado ?? [];

    if (!estadosConfigurados.length) {
      return estadosConPedidos;
    }

    const pedidosMap = new Map<string, SerieDato>();
    const pedidosSinClave: SerieDato[] = [];

    estadosConPedidos.forEach(item => {
      const key = this.getEstadoKey(item.id, item.etiqueta);
      if (key) {
        pedidosMap.set(key, item);
      } else {
        pedidosSinClave.push(item);
      }
    });

    const resultado = estadosConfigurados.map(parametro => {
      const key = this.getEstadoKey(parametro.id, parametro.nombre ?? parametro.valor);
      let match: SerieDato | undefined;

      if (key) {
        match = pedidosMap.get(key);
        pedidosMap.delete(key);
      }

      return match ?? {
        id: parametro.id,
        etiqueta: parametro.nombre ?? parametro.valor ?? 'Estado',
        valor: 0,
      };
    });

    return [...resultado, ...pedidosMap.values(), ...pedidosSinClave];
  });

  pedidosEstadoMax = computed(() => {
    const data = this.pedidosEstadoDistribucion();
    const max = Math.max(...data.map(item => item.valor), 0);
    return max === 0 ? 1 : max;
  });

  productosTop = computed<SerieDato[]>(() => (this.metrics()?.productosPorCategoria ?? []).slice(0, 5));
  productosTotalTop = computed(() => this.productosTop().reduce((acc, item) => acc + item.valor, 0));

  negociosTop = computed<SerieDato[]>(() => (this.metrics()?.negociosPorTipo ?? []).slice(0, 5));
  negociosMax = computed(() => {
    const max = Math.max(...this.negociosTop().map(item => item.valor), 0);
    return max === 0 ? 1 : max;
  });

  repartidoresTop = computed<SerieDato[]>(() => (this.metrics()?.repartidoresPorVehiculo ?? []).slice(0, 5));
  repartidoresMax = computed(() => {
    const max = Math.max(...this.repartidoresTop().map(item => item.valor), 0);
    return max === 0 ? 1 : max;
  });

  donutBackground = computed(() => this.buildDonutBackground(this.productosTop()));

  ngOnInit(): void {
    this.loadMetrics();
  }

  ngOnDestroy(): void {
    this.ordersChart?.destroy();
  }

  formatNumber(value: number): string {
    return value.toLocaleString('es-PE');
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
  }

  formatMinutes(value: number): string {
    if (!Number.isFinite(value) || value <= 0) {
      return '—';
    }
    return `${Math.round(value)} min`;
  }

  getBarHeight(value: number, max: number): string {
    if (max <= 0) return '0%';
    const percent = Math.round((value / max) * 100);
    return `${percent}%`;
  }

  getPaletteColor(index: number): string {
    return this.palette[index % this.palette.length];
  }

  getBarGradient(index: number): string {
    const color = this.getPaletteColor(index);
    return `linear-gradient(180deg, ${color} 0%, ${color}cc 100%)`;
  }

  @ViewChild('ordersChart')
  private set ordersChartCanvas(value: ElementRef<HTMLCanvasElement> | undefined) {
    this.ordersChartRef = value ?? undefined;
    if (value && this.pendingOrdersSeries.length) {
      queueMicrotask(() => this.renderOrdersChart(this.pendingOrdersSeries));
    }
  }

  onNegocioSelected(event: { id: string; nombre: string }): void {
    this.selectedNegocioId.set(event.id);
    this.loadMetrics();
  }

  onSucursalSelected(event: { id: string; nombre: string }): void {
    this.selectedSucursalId.set(event.id);
    this.loadMetrics();
  }

  private getEstadoKey(id?: string | number | null, etiqueta?: string | null): string | null {
    if (id !== undefined && id !== null && id !== '') {
      return String(id);
    }
    if (etiqueta) {
      const value = etiqueta.trim();
      return value ? value.toLowerCase() : null;
    }
    return null;
  }

  private loadMetrics(): void {
    const requestToken = ++this.currentRequestToken;
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const filters = {
      negocioId: this.selectedNegocioId() || undefined,
      sucursalId: this.selectedSucursalId() || undefined,
    };

    this.dashboardService
      .getMetrics(filters)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          if (requestToken === this.currentRequestToken) {
            this.isLoading.set(false);
          }
        })
      )
      .subscribe({
        next: metrics => {
          if (requestToken !== this.currentRequestToken) {
            return;
          }
          this.metrics.set(metrics);
          this.pendingOrdersSeries = metrics.pedidosPorMes ?? [];
          queueMicrotask(() => this.renderOrdersChart(this.pendingOrdersSeries));
        },
        error: error => {
          if (requestToken !== this.currentRequestToken) {
            return;
          }
          this.metrics.set(null);
          this.errorMessage.set(error?.message ?? 'Ocurrió un error al cargar el dashboard.');
          this.pendingOrdersSeries = [];
          queueMicrotask(() => this.renderOrdersChart(this.pendingOrdersSeries));
        },
      });
  }

  private renderOrdersChart(series: SerieDato[]): void {
    if (!this.ordersChartRef) {
      return;
    }

    const canvas = this.ordersChartRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    this.ordersChart?.destroy();

    if (!series.length) {
      this.ordersChart = undefined;
      return;
    }

    const labels = series.map(item => item.etiqueta);
    const values = series.map(item => Number(item.valor ?? 0));

    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    const gradientHeight = canvas.height || canvas.offsetHeight || parent?.clientHeight || 260;
    const gradient = context.createLinearGradient(0, 0, 0, gradientHeight);
    gradient.addColorStop(0, 'rgba(14, 165, 233, 0.35)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0.05)');

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Pedidos',
            data: values,
            borderColor: '#0ea5e9',
            backgroundColor: gradient,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 5,
            pointBackgroundColor: '#0ea5e9',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1.5,
          },
        ],
      },
      options: this.buildChartOptions(),
    };

    this.ordersChart = new Chart(context, config);
  }

  private buildChartOptions(): ChartOptions<'line'> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items: TooltipItem<'line'>[]) => items[0]?.label ?? '',
            label: (item: TooltipItem<'line'>) => `${item.formattedValue ?? item.parsed.y} pedidos`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: '#64748b',
            font: { size: 11, family: 'Inter, system-ui, sans-serif' },
            maxRotation: 0,
            minRotation: 0,
          },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: '#94a3b8',
            font: { size: 11, family: 'Inter, system-ui, sans-serif' },
            precision: 0,
          },
          grid: {
            color: '#e2e8f0',
          },
        },
      },
    };
  }

  private buildDonutBackground(data: SerieDato[]): string {
    const total = data.reduce((acc, item) => acc + item.valor, 0);
    if (total === 0) {
      return '#e2e8f0';
    }

    let acumulado = 0;
    const segmentos = data.map((item, index) => {
      const inicio = (acumulado / total) * 360;
      acumulado += item.valor;
      const fin = (acumulado / total) * 360;
      const color = this.getPaletteColor(index);
      return `${color} ${inicio}deg ${fin}deg`;
    });

    return `conic-gradient(${segmentos.join(', ')})`;
  }
}
