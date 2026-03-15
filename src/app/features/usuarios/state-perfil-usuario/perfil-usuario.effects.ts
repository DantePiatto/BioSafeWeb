import { inject } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { ToastService } from "../../../core/services/toast.service";
import { AdministradorFacade } from "../../administradores/application/administrador.facade";
import { ParametrosService } from "../../../core/services/parametros.service";
import { PerfilUsuarioActions } from "./perfil-usuario.actions";
import { selectUser } from "../../../core/state";
import { switchMap, map, catchError, of, withLatestFrom, tap } from "rxjs";
import { TokenStorageService } from "@features/auth";
import * as AuthActions from '../../../core/state/auth/auth.actions';

export class PerfilUsuarioEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);

  private adminFacade = inject(AdministradorFacade);
  private parametroService = inject(ParametrosService);
  private tokenStorage = inject(TokenStorageService);
  private toast = inject(ToastService);

  loadUserFromAuth$ = createEffect(() =>
    this.actions$.pipe(
        ofType(PerfilUsuarioActions.loadUserFromAuth),
        withLatestFrom(this.store.select(selectUser)),
        switchMap(([_, user]) => {

        if (!user) {
            return of(
            PerfilUsuarioActions.loadUserFailure({ error: 'No hay usuario en sesión' })
            );
        }

        return of(
            PerfilUsuarioActions.loadUserSuccess({ user })
        );
        })
    )
  );

  updatePerfil$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerfilUsuarioActions.updatePerfil),
      switchMap(({ payload }) =>
        this.adminFacade.update(payload).pipe(
          map(r =>
            PerfilUsuarioActions.updatePerfilSuccess({
              message: r.message,
            }),
            
          ),
          catchError(({ error }) =>
            of(
              PerfilUsuarioActions.updatePerfilFailure({
                message: error?.message
              })
            )
          )
        )
      )
    )
  );

  updatePerfilSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PerfilUsuarioActions.updatePerfilSuccess),
        tap(() => {
            const token = this.tokenStorage.getToken();
            this.store.dispatch(AuthActions.restoreSession({ token: token ?? '' }));
        }),
        tap(({ message }) => this.toast.success(message))
      ),
    { dispatch: false }
  );

  getTipoSexo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PerfilUsuarioActions.getTipoSexo),
      switchMap(() =>
        this.parametroService.getSubnivelesById('120').pipe(
          map(list => PerfilUsuarioActions.getTipoSexoSuccess({ parametrosList: list }))
        )
      )
    )
  );
}
