import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, DestroyRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Cupon, GenerarCuponesDto } from '../../domain/cupon.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CuponesActions } from '../../state/cupon.action';
import * as CuponSelector from '../../state/cupon.selectors';
import { selectUser } from '../../../../core/state/auth/auth.selectors';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { combineLatest, map, take } from 'rxjs';

@Component({
  selector: 'app-lista-cupones',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lista-cupones.html',
  styleUrl: './lista-cupones.scss',
})
export class ListaCuponesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);

  showGenerarModal = false;
  showEliminarModal = false;
  cuponAEliminar: { id: string; codigo: string } | null = null;


  formGenerar = this.fb.group({
    cantidad: [
      10,
      [Validators.required, Validators.min(1), Validators.max(200)],
    ],
    prefijo: ['', [Validators.maxLength(10), Validators.pattern(/^[A-Z0-9]*$/)]],
    limiteUsosPorCupon: [1, [Validators.required, Validators.min(1)]],
  });

  private campaniaId$ = this.route.paramMap.pipe(
    map(params => params.get('campaniaId') || '')
  );

  vm$ = combineLatest({
    cupones: this.store.select(CuponSelector.selectCuponesPorCampania),
    total: this.store.select(CuponSelector.selectTotalCuponesCampania),
    loading: this.store.select(CuponSelector.selectLoadingCuponesCampania),
    page: this.store.select(CuponSelector.selectPageCampania),
    pageSize: this.store.select(CuponSelector.selectPageSizeCampania),
    isGeneratingCoupons: this.store.select(
      CuponSelector.selectIsGeneratingCoupons
    ),
    usuarioId: this.store.select(selectUser).pipe(map(user => user?.id || '')),
    campaniaId: this.campaniaId$,
  });


  ngOnInit(): void {
    this.campaniaId$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((campaniaId) => {
      if (campaniaId) {
        this.store.dispatch(
          CuponesActions.loadCuponesPorCampania({
            campaniaId: campaniaId,
            page: 1,
            pageSize: 10,
          })
        );
      }
    });
  }


  onPageChange(newPage: number): void {

    this.vm$.pipe(take(1)).subscribe(vm => {
      this.store.dispatch(
        CuponesActions.loadCuponesPorCampania({
          campaniaId: vm.campaniaId,
          page: newPage,
          pageSize: vm.pageSize,
        })
      );
    });
  }

  onPageSizeChange(newPageSize: number): void {
    this.vm$.pipe(take(1)).subscribe(vm => {
      this.store.dispatch(
        CuponesActions.loadCuponesPorCampania({
          campaniaId: vm.campaniaId,
          page: 1,
          pageSize: newPageSize,
        })
      );
    });
  }

  volver(): void {
    this.router.navigate(['/cupones']);
  }

  abrirModalGenerar(): void {
    this.showGenerarModal = true;
  }

  cerrarModalGenerar(): void {
    this.showGenerarModal = false;
    this.formGenerar.reset({
      cantidad: 10,
      prefijo: '',
      limiteUsosPorCupon: 1,
    });
  }

  generarCupones(): void {
    if (this.formGenerar.invalid) {
      this.formGenerar.markAllAsTouched();
      return;
    }

    this.vm$.pipe(take(1)).subscribe(vm => {
      const v = this.formGenerar.value;
      const dto: GenerarCuponesDto = {
        campaniaId: vm.campaniaId,
        cantidad: v.cantidad || 10,
        prefijo: v.prefijo ? v.prefijo.toUpperCase() : undefined,
        limiteUsosPorCupon: v.limiteUsosPorCupon!,
        asignarUsuarioId: vm.usuarioId || undefined,
      };

      this.store.dispatch(CuponesActions.generarCupones({ dto }));
      this.cerrarModalGenerar();
    });
  }

  getEstadoCupon(cupon: Cupon): { label: string; class: string } {
    if (!cupon.activo) {
      return {
        label: 'Inactivo',
        class: 'bg-slate-100 text-slate-600 ring-slate-200',
      };
    }
    if (cupon.limiteUsos && cupon.usosRealizados >= cupon.limiteUsos) {
      return { label: 'Agotado', class: 'bg-red-50 text-red-700 ring-red-200' };
    }
    if (cupon.usosRealizados > 0) {
      return {
        label: 'En uso',
        class: 'bg-blue-50 text-blue-700 ring-blue-200',
      };
    }
    return {
      label: 'Disponible',
      class: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    };
  }

  confirmarEliminar(id: string, codigo: string): void {
    this.cuponAEliminar = { id, codigo };
    this.showEliminarModal = true;
  }

  eliminarCupon(): void {
    if (!this.cuponAEliminar) return;

    this.store.dispatch(
      CuponesActions.deleteCuponIndividual({ cuponId: this.cuponAEliminar.id })
    );
    this.cerrarModalEliminar();
  }

  cerrarModalEliminar(): void {
    this.showEliminarModal = false;
    this.cuponAEliminar = null;
  }
}