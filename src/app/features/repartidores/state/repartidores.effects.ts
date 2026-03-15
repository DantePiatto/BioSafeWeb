import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { ToastService } from "../../../core/services/toast.service";
import { RepartidorFacade } from "../application/repartidor.facade";
import { RepartidoresActions } from "./repartidores.action";
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from "rxjs";
import * as Sel from './repartidores.selectors';
import { ParametrosService } from "../../../core/services/parametros.service";

export class RepartidoresEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);

  private repartidorFacade = inject(RepartidorFacade);
  private toastService = inject(ToastService);
  private parametroService = inject(ParametrosService);
  private router = inject(Router);

  // Cualquier cambio de query dispara LoadRequested
  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        RepartidoresActions.init,
        RepartidoresActions.refresh,
        RepartidoresActions.changePage,
        RepartidoresActions.changePageSize,
        RepartidoresActions.changeSort
      ),
      map(() => RepartidoresActions.loadRequested())
    )
  );

  // Búsqueda con debounce
  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => RepartidoresActions.loadRequested())
    )
  );

  // Cargar desde el backend (server-side)
  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, q]) =>
        // ✅ Opción A: si tu Facade acepta un objeto
        this.repartidorFacade.getPagination(q).pipe(
          map(r => RepartidoresActions.loadSucceeded({ data: r.results, total: r.totalItems ?? 0 })),
          catchError((e) => of(RepartidoresActions.loadFailed({ error: e?.message ?? 'Error' })))
        )

        // ✅ Opción B (descomenta si tu Facade recibe args sueltos):
        // this.negocioFacade.getPagination(q.page, q.pageSize, q.sort, q.dir, q.search).pipe(
        //   map(r => RepartidoresActions.loadSucceeded({ data: r.data, total: r.total })),
        //   catchError((e) => of(RepartidoresActions.loadFailed({ error: e?.message ?? 'Error' })))
        // )
      )
    )
  );

  createRepartidor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.create),

      switchMap(({ payload }) =>
        this.repartidorFacade.createRepartidor(payload).pipe(
          map(r => RepartidoresActions.createSuccess({ message: r.message })), // El repartidor se registro correcramente
          catchError(({ error }) => {
            // console.log(e);
            return of(RepartidoresActions.createFailure({ message: error.message }))
          })
        ))
    ));

  createRepartidorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.createSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/repartidores'))
      ),
    { dispatch: false }
  );



  createRepartidorFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.createFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/repartidores'))
      ),
    { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.getOne),

      switchMap(({ id }) =>
        this.repartidorFacade.getById(id).pipe(
          map((repartidor) => RepartidoresActions.getOneSuccess({ entity: repartidor })),
        ))
    ));


  updateRepartidor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.update),

      switchMap(({ payload }) =>
        this.repartidorFacade.updateRepartidor(payload).pipe(
          map(r => RepartidoresActions.createSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(RepartidoresActions.createFailure({ message: error.message }))
          })
        ))
    ));

  updateRepartidorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.updateSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/repartidores'))
        // limpia id
      ),
    { dispatch: false }
  );

  updateRepartidorFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.updateFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/repartidores'))
      ),
    { dispatch: false }
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.delete),

      switchMap(({ id }) =>
        this.repartidorFacade.delete(id).pipe(
          map(r => RepartidoresActions.deleteSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(RepartidoresActions.deleteFailure({ message: error.message, messages: error.messages }))
          })
        ))
    ));

  deleteSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.deleteSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/repartidores')),
        map(() => RepartidoresActions.loadRequested()),
      ),
    // { dispatch: false }
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(RepartidoresActions.updateFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
      ),
    { dispatch: false }
  );

  getTipoVehiculos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.getTipoVehiculos),
      switchMap(() =>
        this.parametroService.getSubnivelesById('40').pipe( // '40' VEHICULO
          map((categorias) => RepartidoresActions.getTipoVehiculosSuccess({ parametrosList: categorias })),
        ))
    ));

  getTipoSexo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RepartidoresActions.getTipoVehiculos),
      switchMap(() =>
        this.parametroService.getSubnivelesById('120').pipe(  // '40' SEXO
          map((categorias) => RepartidoresActions.getTipoSexoSuccess({ parametrosList: categorias })),
        ))
    ));

}