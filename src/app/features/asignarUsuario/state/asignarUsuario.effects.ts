import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { AsignarUsuarioActions } from './asignarUsuario.action';
import * as Sel from './asignarUsuario.selectors';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { SucursalUsuariosFacade } from '../application/sucursal-usuarios.facade';
import { NegocioUsuariosFacade } from '../application/negocio-usuarios.facade';
import { IUsuariosAdminFacade } from '../application/usuarios-admin-facade.interface';

@Injectable()
export class AsignarUsuarioEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private facadeSucursal = inject(SucursalUsuariosFacade);
  private facadeNegocio = inject(NegocioUsuariosFacade);
  private toast = inject(ToastService);
  private router = inject(Router);

  private get activeFacade(): IUsuariosAdminFacade<any, any, any, any> {
    const mode = this.store.selectSignal(Sel.selectModeUse)();
    return mode === 'negocio'
      ? this.facadeNegocio
      : this.facadeSucursal;
  }

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AsignarUsuarioActions.init,
        AsignarUsuarioActions.refresh,

        AsignarUsuarioActions.changePage,
        AsignarUsuarioActions.changePageSize,
        AsignarUsuarioActions.changeSort
      ),
      map(() => AsignarUsuarioActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AsignarUsuarioActions.changeSearch),
      debounceTime(400),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => AsignarUsuarioActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AsignarUsuarioActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, q]) =>
        this.activeFacade.getPagination(q).pipe(
          map(r => AsignarUsuarioActions.loadSucceeded({ data: r.results, total: r.totalItems ?? 0 })),
          catchError((e) => of(AsignarUsuarioActions.loadFailed({ error: e?.message ?? 'Error' })))
        )
      )
    )
  );

  asignar$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AsignarUsuarioActions.asignar),
      switchMap(({ payload }) =>
        this.activeFacade.asignarUsuariosSucursal(payload).pipe(
          map(response =>
            AsignarUsuarioActions.asignarSuccess({
              message: response?.message ?? 'Usuarios asignados correctamente',
            })
          ),
          catchError(({ error }) =>
            of(
              AsignarUsuarioActions.asignarFailure({
                message: error?.message ?? 'Error al asignar usuarios',
                messages: error?.messages ?? [],
              })
            )
          )
        )
      )
    )
  );

  asignarSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AsignarUsuarioActions.asignarSuccess),
      tap(({ message }) => {
        this.toast.success(message);
        const mode = this.store.selectSignal(Sel.selectModeUse)();
        const redirectUrl = mode === 'negocio' ? '/negocios' : '/sucursales';
        this.router.navigateByUrl(redirectUrl);
      }),
      map(() => AsignarUsuarioActions.refresh())
    )
  );

  asignarFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AsignarUsuarioActions.asignarFailure),
        tap(({ message, messages }) => {
          if (messages?.length) messages.forEach(m => this.toast.error(m));
          else if (message) this.toast.error(message);
        })
      ),
  );

  getAllUsuariosSucursalBySucursalId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AsignarUsuarioActions.getAllUsuariosByEntidadId),
      switchMap(({ entidadId }) =>
        this.activeFacade.getAllUsuariosSucursalBySucursalId(entidadId).pipe(
          map((data) =>
            AsignarUsuarioActions.getAllUsuariosByEntidadIdSuccess({ data, total: data?.length ?? 0 }),
          ),
          catchError((e) =>
            of(
              AsignarUsuarioActions.getAllUsuariosByEntidadIdFailure({
                error: e?.message ?? 'Error al obtener usuarios asignados por sucursal',
              })
            )
          )
        )
      )
    )
  );

  getAllUsuariosSucursalBySucursalIdFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AsignarUsuarioActions.getAllUsuariosByEntidadIdFailure),
        tap(({ error }) => {
          this.toast.error(error);
        })
      ),
    { dispatch: false }
  );
}