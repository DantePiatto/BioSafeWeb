import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { combineLatest, take } from 'rxjs';
import { Table } from '../../../../shared/components/table/table';
import { AdminRetiroListItem } from '../../domain/retiro.model';
import { RetirosActions } from '../../state/retiros.action';
import * as RetirosSelector from '../../state/retiros.selectors';
import { Router } from '@angular/router';

interface FiltroRetiroForm {
  estado: FormControl<string | null>;
  repartidorId: FormControl<string | null>;
  desde: FormControl<string | null>;
  hasta: FormControl<string | null>;
}

@Component({
  selector: 'app-retiros',
  imports: [CommonModule, ReactiveFormsModule, Table, CurrencyPipe, DatePipe],
  templateUrl: './retiros.html',
  styleUrl: './retiros.scss',
})
export class RetirosComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  estadoOptions = [
    { value: 'Pending', label: 'Pendiente' },
    { value: 'Approved', label: 'Aprobado' },
    { value: 'Paid', label: 'Pagado' },
    { value: 'Canceled', label: 'Cancelado' },
  ];

  filterForm = this.fb.group<FiltroRetiroForm>({
    estado: this.fb.control<string | null>(null),
    repartidorId: this.fb.control<string | null>(null),
    desde: this.fb.control<string | null>(null),
    hasta: this.fb.control<string | null>(null),
  });

  vm$ = combineLatest({
    rows: this.store.select(RetirosSelector.selectRows),
    total: this.store.select(RetirosSelector.selectTotal),
    loading: this.store.select(RetirosSelector.selectLoading),
    page: this.store.select(RetirosSelector.selectPage),
    pageSize: this.store.select(RetirosSelector.selectPageSize),
    headers: this.store.select(RetirosSelector.selectHeaders),

    repartidores: this.store.select(RetirosSelector.selectRepartidores),
    repartidoresLoading: this.store.select(RetirosSelector.selectRepartidoresLoading),
  });

  ngOnInit(): void {
    this.store.dispatch(RetirosActions.init());
    this.store.dispatch(RetirosActions.loadRepartidoresRequested());

    this.syncFilters();
  }

  applyFilters(): void {
    const { estado, repartidorId, desde, hasta } = this.filterForm.value;
    this.store.dispatch(
      RetirosActions.setFilters({
        estado: estado || null,
        repartidorId: repartidorId || null,
        desde: desde || null,
        hasta: hasta || null,
      })
    );
  }

  clearFilters(): void {
    this.filterForm.reset({
      estado: null,
      repartidorId: null,
      desde: null,
      hasta: null,
    });
    this.store.dispatch(RetirosActions.resetFilters());
  }

  onPage(page: number): void {
    this.store.dispatch(RetirosActions.changePage({ page }));
  }

  onPageSize(pageSize: number): void {
    this.store.dispatch(RetirosActions.changePageSize({ pageSize }));
  }

  verDetalle(id: string): void {
    this.router.navigate(['/retiros', id]);
  }

  estadoBadgeClass(estado: string): string {
    switch ((estado || '').toLowerCase()) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 ring-amber-200';
      case 'approved':
        return 'bg-blue-50 text-blue-700 ring-blue-200';
      case 'paid':
        return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
      case 'canceled':
        return 'bg-rose-50 text-rose-700 ring-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 ring-slate-200';
    }
  }

  trackByRetiro = (_: number, row: AdminRetiroListItem) => row.retiroId;

  private syncFilters(): void {
    this.store
      .select(RetirosSelector.selectFilters)
      .pipe(take(1))
      .subscribe((filters) => {
        this.filterForm.patchValue(
          {
            estado: filters.estado,
            repartidorId: filters.repartidorId,
            desde: filters.desde,
            hasta: filters.hasta,
          },
          { emitEvent: false }
        );
      });
  }
}
