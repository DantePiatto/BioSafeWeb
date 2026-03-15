import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { NegociosActions } from './negocios.action';
import * as Sel from './negocios.selectors';
import { NegocioFacade } from '../application/negocio.facade';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { ParametrosService } from '../../../core/services/parametros.service';

@Injectable()
export class RestaurantsEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private negocioFacade = inject(NegocioFacade);
  private toastService = inject(ToastService);
    private parametroService = inject(ParametrosService);
  private router = inject(Router);

  // Cualquier cambio de query dispara LoadRequested
  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        NegociosActions.init,
        NegociosActions.refresh,
        NegociosActions.changePage,
        NegociosActions.changePageSize,
        NegociosActions.changeSort
      ),
      map(() => NegociosActions.loadRequested())
    )
  );

  // Búsqueda con debounce
  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => NegociosActions.loadRequested())
    )
  );

  // Cargar desde el backend (server-side)
  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, q]) =>
        // ✅ Opción A: si tu Facade acepta un objeto
        this.negocioFacade.getPagination(q).pipe(
          map(r => NegociosActions.loadSucceeded({ data: r.results, total: r.totalItems ?? 0 })),
          catchError((e) => of(NegociosActions.loadFailed({ error: e?.message ?? 'Error' })))
        )

        // ✅ Opción B (descomenta si tu Facade recibe args sueltos):
        // this.negocioFacade.getPagination(q.page, q.pageSize, q.sort, q.dir, q.search).pipe(
        //   map(r => NegociosActions.loadSucceeded({ data: r.data, total: r.total })),
        //   catchError((e) => of(NegociosActions.loadFailed({ error: e?.message ?? 'Error' })))
        // )
      )
    )
  );

  createRestaurante$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.create),

      switchMap(({ formData }) =>
        this.negocioFacade.createRestaurante(formData).pipe(
          map(r => NegociosActions.createSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(NegociosActions.createFailure({ message: error.message }))
          })
        ))
    ));

  createRestauranteSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NegociosActions.createSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/negocios'))
      ),
    { dispatch: false }
  );

  createRestauranteFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NegociosActions.createFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/restaurantes'))
      ),
    { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.getOne),

      switchMap(({ id }) =>
        this.negocioFacade.getById(id).pipe(
          map((restaurante) => NegociosActions.getOneSuccess({ entity: restaurante })),
        ))
    ));

  updateRestaurante$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.update),

      switchMap(({ formData }) =>
        this.negocioFacade.updateRestaurante(formData).pipe(
          map(r => NegociosActions.createSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(NegociosActions.createFailure({ message: error.message }))
          })
        ))
    ));

  updateRestauranteSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NegociosActions.updateSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/negocios'))
      ),
    { dispatch: false }
  );

  updateRestauranteFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NegociosActions.updateFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/restaurantes'))
      ),
    { dispatch: false }
  );

  getTipoNegocio$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NegociosActions.getTipoNegocio),
      switchMap(() =>
        this.parametroService.getSubnivelesById('100').pipe( // '100' Tipo de Negocio
          map((categorias) => NegociosActions.getTipoNegocioSuccess({ parametrosList: categorias })),
        ))
    ));

}
