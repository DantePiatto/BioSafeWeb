import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { RetiroFacade } from '../application/retiro.facade';
import { RetirosActions } from './retiros.action';
import * as Sel from './retiros.selectors';
import { ToastService } from '@core/services/toast.service';
import { Router } from '@angular/router';

@Injectable()
export class RetirosEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private facade = inject(RetiroFacade);

  private toast = inject(ToastService);
  private router = inject(Router);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        RetirosActions.init,
        RetirosActions.refresh,
        RetirosActions.changePage,
        RetirosActions.changePageSize,
        RetirosActions.setFilters,
        RetirosActions.resetFilters
      ),
      map(() => RetirosActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RetirosActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([, query]) =>
        this.facade.getAdminRetiros(query).pipe(
          map((result) =>
            RetirosActions.loadSucceeded({ data: result.results, total: result.totalItems ?? 0 })
          ),
          catchError((error) =>
            of(
              RetirosActions.loadFailed({
                error: error?.message ?? 'Error al cargar los retiros',
              })
            )
          )
        )
      )
    )
  );

  loadRepartidores$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RetirosActions.loadRepartidoresRequested),
      switchMap(() =>
        this.facade.getRepartidores().pipe(
          map(items =>
            RetirosActions.loadRepartidoresSucceeded({ repartidores: items })
          ),
          catchError(() =>
            of(RetirosActions.loadRepartidoresFailed({ error: 'Error cargando repartidores' }))
          )
        )
      )
    )
  );

  loadDetalle$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RetirosActions.loadDetalleRequested),
      switchMap(({ id }) =>
        this.facade.getRetiroDetalle(id).pipe(
          map(detalle => RetirosActions.loadDetalleSucceeded({ detalle })),
          catchError(err =>
            of(RetirosActions.loadDetalleFailed({ error: err?.message ?? 'Error al cargar detalle' }))
          )
        )
      )
    )
  );

  aprobar$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RetirosActions.aprobarRequested),
      switchMap(({ id, notaAdmin }) =>
        this.facade.aprobarRetiro(id, notaAdmin).pipe(
          map(() => RetirosActions.aprobarSucceeded()),
          catchError(err =>
            of(RetirosActions.aprobarFailed({ error: err?.message ?? 'Error al aprobar' }))
          )
        )
      )
    )
  );

  aprobarSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RetirosActions.aprobarSucceeded),
        tap(() => this.toast.success('Retiro aprobado correctamente')),
        tap(() => this.router.navigateByUrl('/retiros'))
      ),
    { dispatch: false }
  );

  aprobarFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RetirosActions.aprobarFailed),
        tap(({ error }) => this.toast.error(error || 'Error al aprobar'))

      ),
    { dispatch: false }
  );

  rechazar$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RetirosActions.rechazarRequested),
      switchMap(({ id, motivo }) =>
        this.facade.rechazarRetiro(id, motivo).pipe(
          map(() => RetirosActions.rechazarSucceeded()),
          catchError(err =>
            of(RetirosActions.rechazarFailed({ error: err?.message ?? 'Error al rechazar' }))
          )
        )
      )
    )
  );

  rechazarSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RetirosActions.rechazarSucceeded),
        tap(() => this.toast.success('Retiro rechazado correctamente')),
        tap(() => this.router.navigateByUrl('/retiros'))
      ),
    { dispatch: false }
  );

  rechazarFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RetirosActions.rechazarFailed),
        tap(({ error }) => this.toast.error(error || 'Error al rechazar'))
      ),
    { dispatch: false }
  );

}
