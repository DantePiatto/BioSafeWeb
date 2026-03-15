import { DatePipe, NgClass, NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { finalize, Subscription } from 'rxjs';
import { selectRoleId } from '../../../../core/state';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { Pedido, PedidoEstado, PedidoMetrics } from '../../domain/pedido.model';
import { PedidosService } from '../../application/pedidos.service';
import { PedidosAdministradorSocketService } from '../../application/pedidos-administrador-socket.service';
import { ToastService } from '../../../../core/services/toast.service';
import { NegocioSelectorComponent } from '../../../../shared/components/negocio-selector/negocio-selector';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { PedidoDetalleSocketService } from '../../application/pedido-detalle-socket.service';

type PedidoTab = 'todos' | 'Recibido' | 'Preparando' | 'EnCamino' | 'Entregado' | 'Cancelado';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, ReactiveFormsModule, CurrencyPipe, NegocioSelectorComponent],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss',
})
export class PedidosComponent implements OnInit, OnDestroy {
  private pedidosService = inject(PedidosService);
  private pedidosSocket = inject(PedidosAdministradorSocketService);
  private pedidoDetalleSocket = inject(PedidoDetalleSocketService);
  private destroyRef = inject(DestroyRef);
  private formBuilder = inject(FormBuilder);
  private toast = inject(ToastService);
  private store = inject(Store);

  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);

  readonly isAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.Administrador);
  readonly isBranchAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorSucursal);
  readonly isBusinessAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorNegocio);
  readonly hasManagementPermission = computed(
    () => this.isAdmin() || this.isBranchAdmin() || this.isBusinessAdmin()
  );

  isLoading = signal(true);
  isActionLoading = signal(false);
  error = signal<string | null>(null);
  pedidos = signal<Pedido[]>([]);

  filteredPedidos = computed(() => {
    const estado = this.selectedTab();
    if (estado === 'todos') {
      return this.pedidos();
    }
    return this.pedidos().filter(pedido => {
      if (estado === 'Cancelado') {
        return pedido.estado === 'Cancelado' || pedido.estado === 'Rechazado';
      }
      if (estado === 'Recibido') {
        return pedido.estado === 'Recibido' || pedido.estado === 'Pendiente';
      }
      return pedido.estado === estado;
    });
  });

  readonly shouldShowOnlySubtotal = computed(() =>
    this.isBranchAdmin() || this.isBusinessAdmin()
  );

  selectedPedidoId = signal<string | null>(null);
  selectedPedido = signal<Pedido | null>(null);
  selectedTab = signal<PedidoTab>('todos');
  selectedNegocioId = signal<string>('');
  selectorResetTrigger = signal(0);
  rejectionForms = new Map<string, FormGroup>();
  rejectingPedidoId = signal<string | null>(null);
  pendingDetailReloadId = signal<string | null>(null);
  isDetailLoading = signal(false);
  metrics = signal<PedidoMetrics | null>(null);
  currentPage = signal(1);
  pageSize = signal(10);
  totalItems = signal(0);
  totalPages = signal(1);
  readonly pageOptions = [10, 20, 50];
  readonly pageSummary = computed(() => {
    const total = this.totalItems();
    if (total === 0) {
      return { start: 0, end: 0, total };
    }
    const page = this.currentPage();
    const size = this.pageSize();
    const start = (page - 1) * size + 1;
    const end = Math.min(page * size, total);
    return { start, end, total };
  });

  private statusFlow: PedidoEstado[] = ['Recibido', 'Preparando', 'EnCamino', 'Entregado'];
  private readonly estadoIdByTab: Partial<Record<PedidoTab, number>> = {
    Recibido: 171,
    Preparando: 172,
    EnCamino: 173,
    Entregado: 174,
    Cancelado: 175,
  };

  private detalleRealtimeSubscription: Subscription | null = null;
  private detalleRealtimePedidoId: string | null = null;

  tabs: { label: string; value: PedidoTab; counter: () => number }[] = [
    { label: 'Todos', value: 'todos', counter: () => this.metrics()?.total ?? this.pedidos().length },
    { label: 'Recibidos', value: 'Recibido', counter: () => this.countByEstado('Recibido') },
    { label: 'Preparando', value: 'Preparando', counter: () => this.countByEstado('Preparando') },
    { label: 'En camino', value: 'EnCamino', counter: () => this.countByEstado('EnCamino') },
    { label: 'Entregados', value: 'Entregado', counter: () => this.countByEstado('Entregado') },
    { label: 'Cancelados', value: 'Cancelado', counter: () => this.countByEstado('Cancelado') },
  ];

  trackByPedido = (_: number, pedido: Pedido) => pedido.id;

  ngOnInit(): void {
    this.selectorResetTrigger.update(value => value + 1);
    this.loadPedidos();
    this.initializeRealtime();
  }

  ngOnDestroy(): void {
    localStorage.removeItem(negocioIdLocalStorageKey);
  }

  selectTab(tab: PedidoTab): void {
    this.selectedTab.set(tab);
    this.teardownDetalleRealtime();
    this.selectedPedidoId.set(null);
    this.selectedPedido.set(null);
    this.rejectingPedidoId.set(null);
    this.isDetailLoading.set(false);
    this.currentPage.set(1);
    this.loadPedidos();
  }

  selectPedido(pedido: Pedido): void {
    const alreadySelected = this.selectedPedidoId() === pedido.id;
    this.selectedPedidoId.set(pedido.id);
    this.rejectingPedidoId.set(null);
    if (!this.rejectionForms.has(pedido.id)) {
      this.rejectionForms.set(pedido.id, this.createRejectionForm());
    }

    this.selectedPedido.update(current => {
      if (current && current.id === pedido.id) {
        return {
          ...current,
          ...pedido,
          items: current.items,
          historial: current.historial,
        };
      }
      return pedido;
    });

    const hasDetail = alreadySelected && (this.selectedPedido()?.items?.length ?? 0) > 0 && !this.isDetailLoading();
    if (hasDetail) {
      return;
    }

    this.loadPedidoDetalle(pedido.id);
  }

  canAccept(pedido: Pedido): boolean {
    if (!this.hasManagementPermission()) return false;
    return pedido.estado === 'Recibido' || pedido.estado === 'Pendiente';
  }

  canReject(pedido: Pedido): boolean {
    if (!this.hasManagementPermission()) return false;
    return pedido.estado === 'Recibido' || pedido.estado === 'Pendiente';
  }

  canAdvance(pedido: Pedido): boolean {
    if (!this.hasManagementPermission()) return false;
    if (pedido.estado === 'Cancelado' || pedido.estado === 'Rechazado' || pedido.estado === 'Entregado') return false;
    if (pedido.estado === 'Pendiente' || pedido.estado === 'Recibido') return false;
    return true;
  }

  nextStatusLabel(pedido: Pedido): string {
    const next = this.nextEstado(pedido.estado);
    if (!next) return 'Finalizado';
    switch (next) {
      case 'Preparando':
        return 'Marcar en preparación';
      case 'Entregado':
        return 'Marcar entregado';
      default:
        return 'Actualizar estado';
    }
  }

  acceptPedido(pedido: Pedido): void {
    if (!this.canAccept(pedido)) return;
    this.updatePedido(pedido.id, this.pedidosService.acceptPedido(pedido.id), 'Pedido aceptado correctamente.');
  }

  promptRejection(pedido: Pedido): void {
    if (!this.canReject(pedido)) return;
    const current = this.rejectingPedidoId();
    if (current === pedido.id) {
      return;
    }
    this.rejectingPedidoId.set(pedido.id);
    const form = this.getRejectionForm(pedido.id);
    form.reset();
  }

  cancelRejection(): void {
    const current = this.rejectingPedidoId();
    if (current) {
      this.rejectionForms.get(current)?.reset();
    }
    this.rejectingPedidoId.set(null);
  }

  rejectPedido(pedido: Pedido): void {
    if (!this.canReject(pedido)) return;
    const form = this.getRejectionForm(pedido.id);
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    const comentario = form?.value['motivo'] ?? null;
    this.updatePedido(pedido.id, this.pedidosService.rejectPedido(pedido.id, comentario), 'Pedido rechazado.');
  }

  advancePedido(pedido: Pedido): void {
    // if (!this.canAdvance(pedido)) return;
    // const next = this.nextEstado(pedido.estado);
    // const mensaje = next === 'Entregado' ? 'Pedido marcado como entregado.' : 'Estado actualizado.';
    // this.updatePedido(pedido.id, this.pedidosService.advancePedido(pedido.id), mensaje);
    // alert('La funcionalidad ha sido deshabilitada temporalmente no existe el endpoint.');
  }

  private updatePedido(id: string, observable: ReturnType<PedidosService['acceptPedido']>, message: string): void {
    this.isActionLoading.set(true);
    observable
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isActionLoading.set(false))
      )
      .subscribe({
        next: updated => {
          this.toast.success(message);
          this.pedidos.update(list => list.map(item => (item.id === id ? updated : item)));
          if (this.selectedPedido()?.id === id) {
            this.selectedPedido.set(updated);
          }
          if (this.rejectingPedidoId() === id) {
            this.rejectingPedidoId.set(null);
          }
          if (this.selectedPedidoId() === id) {
            this.pendingDetailReloadId.set(id);
          }
          this.loadPedidos();
        },
        error: () => {
          this.toast.error('No pudimos actualizar el pedido.');
        },
      });
  }

  getRejectionForm(pedidoId: string): FormGroup {
    const existing = this.rejectionForms.get(pedidoId);
    if (existing) {
      return existing;
    }
    const form = this.createRejectionForm();
    this.rejectionForms.set(pedidoId, form);
    return form;
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    if (page === this.currentPage()) return;
    this.currentPage.set(page);
    this.loadPedidos();
  }

  previousPage(): void {
    this.changePage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.changePage(this.currentPage() + 1);
  }

  changePageSize(size: string | number): void {
    const parsed = Number(size);
    if (!parsed || parsed <= 0 || parsed === this.pageSize()) return;
    this.pageSize.set(parsed);
    this.currentPage.set(1);
    this.loadPedidos();
  }

  private loadPedidoDetalle(id: string, options: { skipRealtime?: boolean } = {}): void {
    const normalizedId = (id ?? '').trim();
    if (!normalizedId) return;
    if (!options.skipRealtime) {
      this.setupDetalleRealtime(normalizedId);
    }
    this.isDetailLoading.set(true);
    this.pedidosService
      .getPedidoDetalle(normalizedId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isDetailLoading.set(false))
      )
      .subscribe({
        next: detalle => {
          if (this.selectedPedidoId() === detalle.id) {
            this.selectedPedido.set(detalle);
          }
        },
        error: () => {
          this.toast.error('No pudimos cargar el detalle del pedido.');
        },
      });
  }

  private loadPedidos(): void {
    this.isLoading.set(true);
    this.isActionLoading.set(false);
    this.error.set(null);
    const selected = this.selectedTab();
    const estado = selected === 'todos' ? undefined : (selected === 'Cancelado' ? 'Cancelado' : (selected as PedidoEstado));
    const estadoId = selected === 'todos' ? undefined : this.estadoIdByTab[selected];
    const negocioId = this.selectedNegocioId().trim();
    this.pedidosService
      .getPedidos({
        page: this.currentPage(),
        pageSize: this.pageSize(),
        estado,
        estadoId,
        negocioId: negocioId ? negocioId : undefined,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: response => {
          this.metrics.set(response.metrics);
          this.currentPage.set(response.pagination.pageNumber);
          this.pageSize.set(response.pagination.pageSize);
          this.totalItems.set(response.pagination.totalItems);
          this.totalPages.set(response.pagination.totalPages);
          this.rejectingPedidoId.set(null);
          this.pedidos.set(response.pedidos);
          const currentSelectedId = this.selectedPedidoId();
          if (currentSelectedId) {
            const refreshed = response.pedidos.find(p => p.id === currentSelectedId);
            if (refreshed) {
              this.selectedPedido.update(current => {
                if (current && current.id === refreshed.id) {
                  return {
                    ...current,
                    ...refreshed,
                    items: current.items,
                    historial: current.historial,
                  };
                }
                return current ?? refreshed;
              });
            } else {
              this.selectedPedidoId.set(null);
              this.selectedPedido.set(null);
              this.teardownDetalleRealtime();
            }
          } else if (response.pedidos.length > 0) {
            this.selectPedido(response.pedidos[0]);
          } else {
            this.teardownDetalleRealtime();
          }

          const pendingDetailId = this.pendingDetailReloadId();
          if (pendingDetailId && this.selectedPedidoId() === pendingDetailId) {
            this.pendingDetailReloadId.set(null);
            this.loadPedidoDetalle(pendingDetailId);
          } else if (pendingDetailId) {
            this.pendingDetailReloadId.set(null);
          }
        },
        error: () => {
          this.error.set('No pudimos cargar los pedidos. Intenta nuevamente más tarde.');
        },
      });
  }

  private countByEstado(estado: PedidoEstado): number {
    const metrics = this.metrics();
    if (metrics) {
      switch (estado) {
        case 'Recibido':
          return metrics.recibido;
        case 'Preparando':
          return metrics.preparando;
        case 'EnCamino':
          return metrics.enCamino;
        case 'Entregado':
          return metrics.entregado;
        case 'Cancelado':
          return metrics.cancelado;
        default:
          break;
      }
    }
    return this.pedidos().filter(pedido => {
      if (estado === 'Cancelado') {
        return pedido.estado === 'Cancelado' || pedido.estado === 'Rechazado';
      }
      if (estado === 'Recibido') {
        return pedido.estado === 'Recibido' || pedido.estado === 'Pendiente';
      }
      return pedido.estado === estado;
    }).length;
  }

  formatEstado(estado: PedidoEstado): string {
    switch (estado) {
      case 'Pendiente':
        return 'Pendiente';
      case 'Aceptado':
        return 'Aceptado';
      case 'Recibido':
        return 'Recibido';
      case 'Preparando':
        return 'Preparando';
      case 'EnCamino':
        return 'En camino';
      case 'Entregado':
        return 'Entregado';
      case 'Cancelado':
        return 'Cancelado';
      case 'Rechazado':
        return 'Cancelado';
      default:
        return estado;
    }
  }

  private nextEstado(actual: PedidoEstado): PedidoEstado | null {
    if (actual === 'EnCamino') {
      return 'Entregado';
    }
    const index = this.statusFlow.indexOf(actual);
    if (index === -1) return null;
    for (let i = index + 1; i < this.statusFlow.length; i++) {
      const candidate = this.statusFlow[i];
      if (!candidate) {
        return null;
      }
      if (candidate === 'EnCamino') {
        continue;
      }
      return candidate;
    }
    return null;
  }

  private createRejectionForm(): FormGroup {
    return this.formBuilder.group({
      motivo: ['', [Validators.maxLength(250)]],
    });
  }

  private initializeRealtime(): void {
    this.pedidosSocket
      .connect()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.toast.error('No pudimos iniciar las actualizaciones en tiempo real.');
        },
      });

    this.pedidosSocket.notifications$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(notification => {
        const pedidoId = this.extractPedidoId(notification);
        if (pedidoId) {
          this.pendingDetailReloadId.set(pedidoId);
        }
        this.loadPedidos();
      });

    this.destroyRef.onDestroy(() => {
      this.teardownDetalleRealtime();
      void this.pedidosSocket.disconnect();
      void this.pedidoDetalleSocket.disconnect();
    });
  }

  private setupDetalleRealtime(pedidoId: string): void {
    const normalized = (pedidoId ?? '').trim();
    if (!normalized) {
      this.teardownDetalleRealtime();
      return;
    }

    if (this.detalleRealtimePedidoId === normalized) {
      return;
    }

    this.teardownDetalleRealtime();
    this.detalleRealtimePedidoId = normalized;
    this.detalleRealtimeSubscription = this.pedidoDetalleSocket
      .watchPedido(normalized)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: payload => {
          const payloadId = this.extractPedidoId(payload);
          if (!payloadId || payloadId !== this.selectedPedidoId()) {
            return;
          }
          this.loadPedidoDetalle(payloadId, { skipRealtime: true });
        },
        error: () => {
          this.toast.error('Perdimos las actualizaciones del detalle en tiempo real.');
          if (this.detalleRealtimePedidoId === normalized) {
            this.teardownDetalleRealtime();
          }
        },
      });
  }

  private teardownDetalleRealtime(): void {
    this.detalleRealtimePedidoId = null;
    if (this.detalleRealtimeSubscription) {
      this.detalleRealtimeSubscription.unsubscribe();
      this.detalleRealtimeSubscription = null;
    }
  }

  private extractPedidoId(input: unknown): string | null {
    if (!input || typeof input !== 'object') {
      return null;
    }

    const notification = input as Record<string, unknown>;
    const candidateKeys = ['pedidoId', 'PedidoId', 'pedidoID', 'PedidoID', 'id'];

    for (const key of candidateKeys) {
      const value = notification[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }

    const rawPedido = notification['pedido'];
    if (rawPedido && typeof rawPedido === 'object') {
      const nestedId = (rawPedido as Record<string, unknown>)['id'];
      if (typeof nestedId === 'string' && nestedId.trim().length > 0) {
        return nestedId.trim();
      }
    }

    return null;
  }

  shouldShowInlineDecision(pedido: Pedido): boolean {
    return this.hasManagementPermission() && (pedido.estado === 'Recibido' || pedido.estado === 'Pendiente');
  }

  acceptFromList(pedido: Pedido, event: Event): void {
    event.stopPropagation();
    this.selectPedido(pedido);
    this.acceptPedido(pedido);
  }

  promptRejectionFromList(pedido: Pedido, event: Event): void {
    event.stopPropagation();
    this.selectPedido(pedido);
    this.promptRejection(pedido);
  }

  onNegocioSelected(event: { id: string; nombre: string }): void {
    const negocioId = (event.id ?? '').trim();
    this.selectedNegocioId.set(negocioId);

    if (negocioId) {
      localStorage.setItem(negocioIdLocalStorageKey, negocioId);
    } else {
      localStorage.removeItem(negocioIdLocalStorageKey);
    }

    this.currentPage.set(1);
    this.teardownDetalleRealtime();
    this.selectedPedidoId.set(null);
    this.selectedPedido.set(null);
    this.metrics.set(null);
    this.pedidos.set([]);
    this.rejectionForms.clear();
    this.rejectingPedidoId.set(null);
    this.pendingDetailReloadId.set(null);
    this.isDetailLoading.set(false);
    this.loadPedidos();
  }
}
