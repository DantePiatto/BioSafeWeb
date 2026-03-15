import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, withLatestFrom } from 'rxjs';
import { SucursalesActions } from './sucursal.action';
import * as Sel from './sucursal.selectors';
import { SucursalFacade } from '@features/sucursales/application/sucursal.facade';
import { ToastService } from '@core/services/toast.service';
import { Router } from '@angular/router';
import { UserFacade } from '@features/usuarios';

@Injectable()
export class SucursalesEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private facade = inject(SucursalFacade);
  private facadeUsuario = inject(UserFacade);
  private toast = inject(ToastService);
  private router = inject(Router);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        SucursalesActions.init,
        SucursalesActions.refresh,
        SucursalesActions.changePage,
        SucursalesActions.changePageSize,
        SucursalesActions.changeSort
      ),
      map(() => SucursalesActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.changeSearch),
      debounceTime(400),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => SucursalesActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, q]) =>
        this.facade.getPagination(q).pipe(
          map(r => SucursalesActions.loadSucceeded({ data: r.results, total: r.totalItems ?? 0 })),
          catchError((e) => of(SucursalesActions.loadFailed({ error: e?.message ?? 'Error' })))
        )
      )
    )
  );

  create$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.create),
      switchMap(({ payload }) =>
        this.facade.create(payload).pipe(
          map(r => SucursalesActions.createSuccess({ message: r.message })),
          catchError(({ error }) => of(SucursalesActions.createFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  createSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.createSuccess),
      switchMap(({ message }) => {
        this.toast.success(message);
        this.router.navigateByUrl('/sucursales');
        return of(SucursalesActions.loadRequested());
      })
    )
  );

  createFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.createFailure),
      switchMap(({ message, messages }) => {
        if (messages && messages.length) messages.forEach(m => this.toast.error(m));
        else if (message) this.toast.error(message);
        return of();
      })
    ), { dispatch: false }
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.update),
      switchMap(({ payload }) =>
        this.facade.update(payload).pipe(
          map(r => SucursalesActions.updateSuccess({ message: r.message })),
          catchError(({ error }) => of(SucursalesActions.updateFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.updateSuccess),
      switchMap(({ message }) => {
        this.toast.success(message);
        this.router.navigateByUrl('/sucursales');
        return of(SucursalesActions.loadRequested());
      })
    )
  );

  updateFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.updateFailure),
      switchMap(({ message, messages }) => {
        if (messages && messages.length) messages.forEach(m => this.toast.error(m));
        else if (message) this.toast.error(message);
        return of();
      })
    ), { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SucursalesActions.getOne),
      switchMap(({ id }) =>
        this.facade.getById(id).pipe(
          map((s) => SucursalesActions.getOneSuccess({ entity: s }))
        )
      )
    )
  );

}
