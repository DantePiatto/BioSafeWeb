import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import * as RetirosSelector from '@features/retiros/state/retiros.selectors';
import { RetirosActions } from '@features/retiros/state/retiros.action';

@Component({
  selector: 'app-retiro-detalle',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './retiro-detalle.html',
  styleUrl: './retiro-detalle.scss',
})
export class RetiroDetalleComponent implements OnInit {
  private route = inject(ActivatedRoute);
  router = inject(Router);
  private fb = inject(FormBuilder);
  
  private store = inject(Store);
  canManage = false;

  vm$ = combineLatest({
    detalle: this.store.select(RetirosSelector.selectDetalle),
    detalleLoading: this.store.select(RetirosSelector.selectDetalleLoading),
    detalleError: this.store.select(RetirosSelector.selectDetalleError),

    approving: this.store.select(RetirosSelector.selectAprobarLoading),
    rejecting: this.store.select(RetirosSelector.selectRechazarLoading),
  });

  approveForm = this.fb.group({
    notaAdmin: this.fb.control<string | null>(null),
  });

  rejectForm = this.fb.group({
    motivo: this.fb.control<string | null>(null, { validators: [Validators.required, Validators.minLength(3)] }),
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/retiros']);
      return;
    }

    this.store.dispatch(RetirosActions.loadDetalleRequested({ id }));

    this.store.select(RetirosSelector.selectDetalle).subscribe(detalle => {
      if (!detalle) return;

      const estado = (detalle.estado ?? '').toLowerCase().trim();
      this.canManage = ['pending', 'pendiente'].includes(estado);
    });
  }

  aprobar(): void {
    const detalle = this.store.selectSignal(RetirosSelector.selectDetalle)();
    if (!detalle || !this.canManage) return;

    this.store.dispatch(
      RetirosActions.aprobarRequested({
        id: detalle.retiroId,
        notaAdmin: this.approveForm.value.notaAdmin
      })
    );
  }

  rechazar(): void {
    const detalle = this.store.selectSignal(RetirosSelector.selectDetalle)();
    if (!detalle || !this.canManage) return;

    if (this.rejectForm.invalid) {
      this.rejectForm.markAllAsTouched();
      return;
    }

    this.store.dispatch(
      RetirosActions.rechazarRequested({
        id: detalle.retiroId,
        motivo: this.rejectForm.value.motivo ?? ''
      })
    );
  }

}
