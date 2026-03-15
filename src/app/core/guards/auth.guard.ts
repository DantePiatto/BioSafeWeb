import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { selectAuthLoaded, selectHealthOk, selectIsAuthenticated, selectRoleId } from "../state";
import { combineLatest, filter, map, race, switchMap, take } from "rxjs";
import { Actions, ofType } from "@ngrx/effects";
import * as Auth from '../state/auth/auth.actions';
import { RolEnum } from "../enums/rol-enum";

const ALLOWED_ROLES = [
  RolEnum.Administrador,
  RolEnum.AdministradorNegocio,
  RolEnum.AdministradorSucursal
];

export const authGuard: CanActivateFn = (_route, state) => {
  const store = inject(Store);
  const router = inject(Router);
  const actions$ = inject(Actions);

  const loaded$ = store.select(selectAuthLoaded).pipe(filter(Boolean), take(1));
  const restoreDone$ = actions$.pipe(ofType(Auth.restoreSuccess, Auth.restoreFailure), take(1));

  return race(loaded$, restoreDone$).pipe(
    switchMap(() =>
      combineLatest([
        store.select(selectHealthOk).pipe(take(1)),
        store.select(selectIsAuthenticated).pipe(take(1)),
        store.select(selectRoleId).pipe(take(1)),
      ]).pipe(
        map(([healthOk, isAuth, roleId]) => {
          if (!healthOk) return router.createUrlTree(['/maintenance']);
          
          if (!isAuth) {
            sessionStorage.setItem('returnUrl', state.url);
            return router.createUrlTree(['/auth'], { queryParams: { returnUrl: state.url } });
          }

          const hasAccess = ALLOWED_ROLES.includes(Number(roleId));

          if (!hasAccess) {
            return router.createUrlTree(['/acceso-denegado']);
          }
          
          return true;
        })
      )
    )
  );
};
